import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { Resend } from 'resend';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLeadsContactDto } from './dto/create-leads-contact.dto';
import { UpdateLeadsContactDto } from './dto/update-leads-contact.dto';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

@Injectable()
export class LeadsContactService {
  private readonly logger = new Logger(LeadsContactService.name);
  private readonly resend: Resend | null;
  private readonly fromEmail: string;
  private readonly enquiryToEmail: string;
  private readonly jobToEmail: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly cdn: CdnService,
  ) {
    const apiKey = this.config.get<string>('resend.apiKey')?.trim() ?? '';
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.fromEmail = this.config.get<string>('resend.from')?.trim() ?? '';
    this.enquiryToEmail = this.config.get<string>('resend.to')?.trim() ?? '';
    this.jobToEmail = this.config.get<string>('resend.jobTo')?.trim() ?? '';
  }

  async create(dto: CreateLeadsContactDto, cvFile?: CdnFile) {
    const inquiryType =
      dto.inquiryType === 'job' || Boolean(cvFile) ? 'job' : 'enquiry';

    if (inquiryType === 'job') {
      if (!dto.position?.trim()) {
        throw new BadRequestException(
          'Position Applying For is required for job applications.',
        );
      }
      if (!cvFile) {
        throw new BadRequestException(
          'Resume (PDF or DOC/DOCX) is required for job applications.',
        );
      }
    }

    let resumeUrl: string | null = null;
    if (cvFile) {
      resumeUrl = await this.cdn.upload(cvFile, 'leads/resumes', 'document');
    }

    try {
      const created = await this.prisma.leadsContact.create({
        data: {
          fullName: dto.fullName,
          email: dto.email.toLowerCase(),
          phone: dto.phone || null,
          message: dto.message,
          inquiryType,
          position: inquiryType === 'job' ? dto.position!.trim() : null,
          resumeUrl,
        },
      });

      await this.sendNotificationEmail(dto, inquiryType === 'job', cvFile);
      return created;
    } catch (error) {
      if (resumeUrl) {
        await this.cdn.delete(resumeUrl);
      }
      throw error;
    }
  }

  private async sendNotificationEmail(
    dto: CreateLeadsContactDto,
    isJob: boolean,
    cvFile?: CdnFile,
  ) {
    if (!this.resend) {
      this.logger.warn('RESEND_API_KEY is not configured; skipping email.');
      return;
    }

    const toEmail = isJob ? this.jobToEmail : this.enquiryToEmail;
    if (!this.fromEmail || !toEmail) {
      this.logger.warn(
        isJob
          ? 'RESEND_FROM / JOB_NOTIFICATION_EMAIL not configured; skipping email.'
          : 'RESEND_FROM / CONTACT_NOTIFICATION_EMAIL not configured; skipping email.',
      );
      return;
    }

    const subject = isJob
      ? `Job Application: ${dto.position?.trim() || 'General'} — ${dto.fullName}`
      : `New Website Enquiry — ${dto.fullName}`;

    const badgeLabel = isJob ? 'JOB APPLICATION' : 'PROJECT ENQUIRY';
    const headingText = isJob
      ? 'New Job Application Received'
      : 'New Website Enquiry Received';
    const receivedAt = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    });

    const detailRows: [string, string][] = [
      ['Full Name', dto.fullName],
      ['Email', dto.email],
      ['Phone', dto.phone?.trim() || 'Not provided'],
      ['Type', isJob ? 'Careers / Job Application' : 'Contact Us Enquiry'],
      ...(isJob && dto.position?.trim()
        ? [['Position', dto.position.trim()] as [string, string]]
        : []),
      ...(cvFile?.originalname
        ? [['Attachment', cvFile.originalname] as [string, string]]
        : []),
    ];

    const messageLabel = isJob ? 'About the Applicant' : 'Message';

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background-color:#F4F4F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#202020;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F4F2;padding:32px 16px;">
            <tr>
              <td align="center">
                <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border:1px solid #E5E5E2;">
                  <tr>
                    <td style="background-color:#090204;padding:28px 32px;border-bottom:4px solid #6B1720;">
                      <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:1.6px;color:#E58A93;text-transform:uppercase;">
                        Sri Satya Constructions &bull; ${escapeHtml(badgeLabel)}
                      </p>
                      <h1 style="margin:0;font-size:22px;font-weight:600;line-height:1.3;color:#FFFFFF;">
                        ${escapeHtml(headingText)}
                      </h1>
                    </td>
                  </tr>

                  <tr>
                    <td style="background-color:#FAF6F4;padding:18px 32px;border-bottom:1px solid #E5E5E2;">
                      <p style="margin:0;font-size:17px;font-weight:600;color:#202020;">
                        ${escapeHtml(dto.fullName)}
                      </p>
                      <p style="margin:4px 0 0 0;font-size:13px;color:#626260;">
                        <a href="mailto:${escapeHtml(dto.email)}" style="color:#6B1720;text-decoration:none;font-weight:500;">${escapeHtml(dto.email)}</a>
                        ${dto.phone?.trim() ? ` &nbsp;&bull;&nbsp; <a href="tel:${escapeHtml(dto.phone.trim())}" style="color:#202020;text-decoration:none;">${escapeHtml(dto.phone.trim())}</a>` : ''}
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:24px 32px 8px 32px;">
                      <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:1.2px;color:#626260;text-transform:uppercase;">
                        Contact Details
                      </p>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #E5E5E2;">
                        ${detailRows
                          .map(
                            ([label, val]) => `
                          <tr>
                            <td style="padding:10px 0;border-bottom:1px solid #EFEFEB;font-size:13px;font-weight:600;color:#626260;width:130px;vertical-align:top;">
                              ${escapeHtml(label)}
                            </td>
                            <td style="padding:10px 0;border-bottom:1px solid #EFEFEB;font-size:14px;color:#202020;">
                              ${escapeHtml(val)}
                            </td>
                          </tr>`,
                          )
                          .join('')}
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:18px 32px 24px 32px;">
                      <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:1.2px;color:#626260;text-transform:uppercase;">
                        ${escapeHtml(messageLabel)}
                      </p>
                      <div style="background-color:#FAFAF9;border-left:3px solid #6B1720;padding:14px 16px;font-size:14px;line-height:1.6;color:#202020;white-space:pre-line;">
                        ${escapeHtml(dto.message)}
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 32px 28px 32px;">
                      <a href="mailto:${escapeHtml(dto.email)}?subject=${encodeURIComponent(`Re: ${subject}`)}" style="display:inline-block;background-color:#6B1720;color:#FFFFFF;font-size:12px;font-weight:600;letter-spacing:0.8px;text-transform:uppercase;text-decoration:none;padding:12px 22px;">
                        Reply to ${escapeHtml(dto.fullName)} &rarr;
                      </a>
                    </td>
                  </tr>

                  <tr>
                    <td style="background-color:#FAFAF9;padding:16px 32px;border-top:1px solid #E5E5E2;font-size:12px;color:#8E8E8E;">
                      Submitted on ${escapeHtml(receivedAt)} IST &bull; Sri Satya Constructions Website
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    try {
      const { error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: [toEmail],
        replyTo: dto.email,
        subject,
        html,
        ...(cvFile?.buffer
          ? {
              attachments: [
                {
                  filename: cvFile.originalname || 'resume.pdf',
                  content: cvFile.buffer,
                },
              ],
            }
          : {}),
      });
      if (error) {
        this.logger.error(`Resend failed: ${error.message}`);
      }
    } catch (err) {
      this.logger.error(
        `Failed to send Resend email: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<Prisma.LeadsContactGetPayload<object>>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where: Prisma.LeadsContactWhereInput = {};

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
        { position: { contains: search, mode: 'insensitive' } },
        { inquiryType: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.LeadsContactOrderByWithRelationInput[] =
      query.onlyDeleted ? [{ deletedAt: 'desc' }] : [{ createdAt: 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.leadsContact.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.leadsContact.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  findDeleted(query: PaginationQueryDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string) {
    const leadsContact = await this.prisma.leadsContact.findFirst({
      where: { id, deletedAt: null },
    });
    if (!leadsContact) {
      throw new NotFoundException('Lead contact not found');
    }
    return leadsContact;
  }

  async update(id: string, dto: UpdateLeadsContactDto) {
    await this.findOne(id);
    const data: Prisma.LeadsContactUpdateInput = {};

    if (dto.fullName !== undefined) data.fullName = dto.fullName;
    if (dto.email !== undefined) data.email = dto.email.toLowerCase();
    if (dto.phone !== undefined) data.phone = dto.phone || null;
    if (dto.message !== undefined) data.message = dto.message;
    if (dto.inquiryType !== undefined) data.inquiryType = dto.inquiryType;
    if (dto.position !== undefined) data.position = dto.position || null;

    return this.prisma.leadsContact.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.leadsContact.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.leadsContact.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException('Deleted lead contact not found');
    }

    return this.prisma.leadsContact.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
