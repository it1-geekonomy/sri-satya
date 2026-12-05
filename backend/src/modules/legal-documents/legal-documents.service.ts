import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  LegalDocumentType as PrismaLegalDocumentType,
  Prisma,
} from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../common/enums/legal-document-type.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLegalDocumentDto } from './dto/create-legal-document.dto';
import { QueryLegalDocumentsDto } from './dto/query-legal-documents.dto';
import { UpdateLegalDocumentDto } from './dto/update-legal-document.dto';

@Injectable()
export class LegalDocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLegalDocumentDto) {
    const status = (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus;
    if (status === PrismaContentStatus.published) {
      await this.assertNoPublishedDocument(dto.type);
    }

    try {
      return await this.prisma.legalDocument.create({
        data: {
          type: dto.type as PrismaLegalDocumentType,
          title: dto.title,
          content: dto.content,
          status,
        },
      });
    } catch (error) {
      this.throwIfPublishedConflict(error);
      throw error;
    }
  }

  async findAll(query: QueryLegalDocumentsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.LegalDocumentWhereInput = {};

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }
    if (query.type) where.type = query.type as PrismaLegalDocumentType;
    if (query.status) where.status = query.status as PrismaContentStatus;
    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.LegalDocumentOrderByWithRelationInput[] =
      query.onlyDeleted
        ? [{ deletedAt: 'desc' }, { createdAt: 'desc' }]
        : [{ updatedAt: 'desc' }];
    const [items, total] = await this.prisma.$transaction([
      this.prisma.legalDocument.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.legalDocument.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  findDeleted(query: QueryLegalDocumentsDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  findPublished(type: LegalDocumentType) {
    return this.prisma.legalDocument.findFirst({
      where: {
        type: type as PrismaLegalDocumentType,
        status: PrismaContentStatus.published,
        deletedAt: null,
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const document = await this.prisma.legalDocument.findFirst({
      where: { id, deletedAt: null },
    });
    if (!document) throw new NotFoundException('Legal document not found');
    return document;
  }

  async update(id: string, dto: UpdateLegalDocumentDto) {
    const existing = await this.findOne(id);
    const type = dto.type ?? (existing.type as LegalDocumentType);
    const status = (dto.status ?? existing.status) as PrismaContentStatus;

    if (status === PrismaContentStatus.published) {
      await this.assertNoPublishedDocument(type, id);
    }

    try {
      return await this.prisma.legalDocument.update({
        where: { id },
        data: {
          type: dto.type as PrismaLegalDocumentType | undefined,
          title: dto.title?.trim(),
          content: dto.content,
          status: dto.status as PrismaContentStatus | undefined,
        },
      });
    } catch (error) {
      this.throwIfPublishedConflict(error);
      throw error;
    }
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.legalDocument.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.legalDocument.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Legal document not found');
    if (!existing.deletedAt) {
      throw new BadRequestException('Legal document is not deleted');
    }

    if (existing.status === PrismaContentStatus.published) {
      await this.assertNoPublishedDocument(
        existing.type as LegalDocumentType,
        id,
      );
    }

    try {
      return await this.prisma.legalDocument.update({
        where: { id },
        data: { deletedAt: null },
      });
    } catch (error) {
      this.throwIfPublishedConflict(error);
      throw error;
    }
  }

  private async assertNoPublishedDocument(
    type: LegalDocumentType,
    ignoreId?: string,
  ) {
    const existing = await this.prisma.legalDocument.findFirst({
      where: {
        type: type as PrismaLegalDocumentType,
        status: PrismaContentStatus.published,
        deletedAt: null,
        ...(ignoreId ? { id: { not: ignoreId } } : {}),
      },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(
        `A published ${type} document already exists. Archive it before publishing another.`,
      );
    }
  }

  private throwIfPublishedConflict(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(
        'A published document of this type already exists.',
      );
    }
  }
}
