import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Certification, ContentStatus, Prisma } from '@prisma/client';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCertificationDto } from './dto/create-certification.dto';
import { QueryCertificationsDto } from './dto/query-certifications.dto';
import { UpdateCertificationDto } from './dto/update-certification.dto';

const CDN_FOLDER = 'certifications';

const orderBy: Prisma.CertificationOrderByWithRelationInput[] = [
  { displayOrder: 'asc' },
  { id: 'asc' },
];

@Injectable()
export class CertificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateCertificationDto,
    file?: CdnFile,
  ): Promise<Certification> {
    if (!file) {
      throw new BadRequestException('Certificate image file is required.');
    }

    const certificateImageUrl = await this.cdnService.upload(
      file,
      CDN_FOLDER,
      'image',
    );

    try {
      return await this.prisma.certification.create({
        data: {
          certificateImageUrl,
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? 'draft') as ContentStatus,
        },
      });
    } catch (error) {
      await this.cdnService.delete(certificateImageUrl);
      throw error;
    }
  }

  async findAll({
    page = 1,
    limit = 20,
    status,
    includeDeleted,
    onlyDeleted,
  }: QueryCertificationsDto) {
    const where: Prisma.CertificationWhereInput = { status };
    if (onlyDeleted) where.deletedAt = { not: null };
    else if (!includeDeleted) where.deletedAt = null;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.certification.findMany({
        where,
        orderBy: onlyDeleted ? [{ deletedAt: 'desc' }, { id: 'asc' }] : orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.certification.count({ where }),
    ]);
    return buildPaginatedResult(items, total, page, limit);
  }

  findPublic() {
    return this.prisma.certification.findMany({
      where: { status: ContentStatus.published, deletedAt: null },
      orderBy,
    });
  }

  async findOne(id: string) {
    const record = await this.prisma.certification.findUnique({
      where: { id, deletedAt: null },
    });
    if (!record) throw new NotFoundException('Certification not found');
    return record;
  }

  async update(
    id: string,
    dto: UpdateCertificationDto,
    file?: CdnFile,
  ): Promise<Certification> {
    const existing = await this.findOne(id);

    const data: Prisma.CertificationUpdateInput = {};
    if (dto.displayOrder !== undefined) {
      data.displayOrder = dto.displayOrder;
    }
    if (dto.status !== undefined) {
      data.status = dto.status as ContentStatus;
    }

    let uploadedUrl: string | undefined;
    if (file) {
      uploadedUrl = await this.cdnService.upload(file, CDN_FOLDER, 'image');
      data.certificateImageUrl = uploadedUrl;
    }

    let updated: Certification;
    try {
      updated = await this.updateActive(id, data);
    } catch (error) {
      if (uploadedUrl) {
        await this.cdnService.delete(uploadedUrl);
      }
      throw error;
    }

    if (
      uploadedUrl &&
      existing.certificateImageUrl !== updated.certificateImageUrl
    ) {
      await this.cdnService.delete(existing.certificateImageUrl);
    }

    return updated;
  }

  remove(id: string) {
    return this.updateActive(id, { deletedAt: new Date() });
  }

  async restore(id: string) {
    const result = await this.prisma.certification.updateManyAndReturn({
      where: { id, deletedAt: { not: null } },
      data: { deletedAt: null },
    });
    if (result.length) return result[0];
    await this.findOne(id);
    throw new BadRequestException('Certification is not deleted');
  }

  private async updateActive(
    id: string,
    data: Prisma.CertificationUpdateInput,
  ) {
    try {
      return await this.prisma.certification.update({
        where: { id, deletedAt: null },
        data,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Certification not found');
      }
      throw error;
    }
  }
}
