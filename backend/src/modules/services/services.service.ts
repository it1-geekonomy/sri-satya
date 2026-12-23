import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  Prisma,
  Service,
} from '@prisma/client';
import { nullableTrim } from '../../common/dto/dto-transforms';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateServiceDto,
  ServiceScopeItemDto,
} from './dto/create-service.dto';
import { QueryServicesDto } from './dto/query-services.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

const CDN_FOLDER = 'services';
const MAX_SLUG_LENGTH = 255;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH);
}

function serializeScopeItems(
  items?: ServiceScopeItemDto[],
): Prisma.InputJsonValue {
  return (items ?? []).map((item) => ({
    title: item.title.trim(),
    description: item.description.trim(),
  })) as Prisma.InputJsonValue;
}

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cdn: CdnService,
  ) {}

  async create(dto: CreateServiceDto, file?: CdnFile): Promise<Service> {
    const uploadedUrl = file
      ? await this.cdn.upload(file, CDN_FOLDER, 'image')
      : undefined;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const slug = await this.resolveSlug(tx, dto.serviceName, dto.slug);

        return tx.service.create({
          data: {
            serviceName: dto.serviceName.trim(),
            title: dto.title.trim(),
            slug,
            shortDescription: nullableTrim(dto.shortDescription) ?? null,
            serviceImageUrl: uploadedUrl ?? null,
            content: dto.content ?? null,
            scopeItems: serializeScopeItems(dto.scopeItems),
            displayOrder: dto.displayOrder ?? 1,
            metaTitle: nullableTrim(dto.metaTitle) ?? null,
            metaDescription: nullableTrim(dto.metaDescription) ?? null,
            status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
          },
        });
      });
    } catch (error) {
      await this.deleteFromCdnSafe(uploadedUrl);
      this.rethrowKnownPrismaError(error);
    }
  }

  async findAll(query: QueryServicesDto) {
    const where: Prisma.ServiceWhereInput = this.buildFilterWhere(query);

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }

    const orderBy: Prisma.ServiceOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }, { createdAt: 'desc' }]
      : [{ displayOrder: 'asc' }, { createdAt: 'desc' }];

    return this.paginateServices(where, orderBy, query.page, query.limit);
  }

  findDeleted(query: PaginationQueryDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  findPublicDropdown() {
    return this.prisma.service.findMany({
      where: {
        deletedAt: null,
        status: PrismaContentStatus.published,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        slug: true,
        title: true,
        serviceName: true,
      },
    });
  }

  async findPublicBySlug(slug: string) {
    const service = await this.prisma.service.findFirst({
      where: {
        slug,
        deletedAt: null,
        status: PrismaContentStatus.published,
      },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    const related = await this.prisma.service.findMany({
      where: {
        id: { not: service.id },
        deletedAt: null,
        status: PrismaContentStatus.published,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        serviceName: true,
        title: true,
        slug: true,
        shortDescription: true,
        serviceImageUrl: true,
        displayOrder: true,
      },
    });

    return {
      ...service,
      related,
    };
  }

  async findOne(id: string): Promise<Service> {
    const service = await this.prisma.service.findFirst({
      where: { id, deletedAt: null },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return service;
  }

  async update(
    id: string,
    dto: UpdateServiceDto,
    file?: CdnFile,
  ): Promise<Service> {
    const existing = await this.findOne(id);
    const uploadedUrl = file
      ? await this.cdn.upload(file, CDN_FOLDER, 'image')
      : undefined;

    const oldUrlToDelete =
      uploadedUrl &&
      existing.serviceImageUrl &&
      existing.serviceImageUrl !== uploadedUrl
        ? existing.serviceImageUrl
        : undefined;

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        const slug =
          dto.slug !== undefined
            ? await this.resolveSlug(
                tx,
                dto.serviceName ?? existing.serviceName,
                dto.slug,
                id,
              )
            : undefined;

        return tx.service.update({
          where: { id },
          data: {
            serviceName: dto.serviceName?.trim(),
            title: dto.title?.trim(),
            slug,
            shortDescription: nullableTrim(dto.shortDescription),
            ...(uploadedUrl ? { serviceImageUrl: uploadedUrl } : {}),
            content: nullableTrim(dto.content),
            ...(dto.scopeItems !== undefined
              ? { scopeItems: serializeScopeItems(dto.scopeItems) }
              : {}),
            displayOrder: dto.displayOrder,
            metaTitle: nullableTrim(dto.metaTitle),
            metaDescription: nullableTrim(dto.metaDescription),
            status: dto.status as PrismaContentStatus | undefined,
          },
        });
      });

      await this.deleteFromCdnSafe(oldUrlToDelete);
      return updated;
    } catch (error) {
      await this.deleteFromCdnSafe(uploadedUrl);
      this.rethrowKnownPrismaError(error);
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.service.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string): Promise<Service> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.service.findUnique({ where: { id } });
      if (!existing) {
        throw new NotFoundException('Service not found');
      }
      if (!existing.deletedAt) {
        throw new BadRequestException('Service is not deleted');
      }

      return tx.service.update({
        where: { id },
        data: { deletedAt: null },
      });
    });
  }

  private buildFilterWhere(query: QueryServicesDto): Prisma.ServiceWhereInput {
    const where: Prisma.ServiceWhereInput = {};
    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { serviceName: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }
    return where;
  }

  private async paginateServices(
    where: Prisma.ServiceWhereInput,
    orderBy: Prisma.ServiceOrderByWithRelationInput[],
    rawPage = 1,
    rawLimit = 20,
  ) {
    const page = rawPage;
    const limit = rawLimit;
    const skip = (page - 1) * limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.service.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.service.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  private async resolveSlug(
    tx: Prisma.TransactionClient,
    title: string,
    explicitSlug?: string,
    excludeId?: string,
  ): Promise<string> {
    if (explicitSlug !== undefined) {
      const normalized = slugify(explicitSlug);
      if (!normalized) {
        throw new BadRequestException(
          'Slug must contain at least one alphanumeric character.',
        );
      }

      const existing = await tx.service.findFirst({
        where: {
          slug: normalized,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException(
          `Service slug "${normalized}" already exists`,
        );
      }
      return normalized;
    }

    const base = slugify(title) || 'service';
    let candidate = base;
    let suffix = 2;

    while (
      await tx.service.findFirst({
        where: {
          slug: candidate,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      })
    ) {
      const suffixText = `-${suffix}`;
      candidate = `${base.slice(0, MAX_SLUG_LENGTH - suffixText.length)}${suffixText}`;
      suffix += 1;
    }

    return candidate;
  }

  private async deleteFromCdnSafe(url?: string | null): Promise<void> {
    if (!url) return;
    await Promise.allSettled([this.cdn.delete(url)]);
  }

  private rethrowKnownPrismaError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Service slug already exists');
    }
    throw error;
  }
}
