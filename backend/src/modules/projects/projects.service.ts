import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  Prisma,
  Project,
} from '@prisma/client';
import { nullableTrim } from '../../common/dto/dto-transforms';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { QueryProjectsDto } from './dto/query-projects.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

export type ProjectUploadFiles = {
  cardImage?: CdnFile[];
  bannerImage?: CdnFile[];
  galleryImages?: CdnFile[];
};

const PUBLIC_PROJECT_LIST_SELECT = {
  id: true,
  title: true,
  slug: true,
  category: true,
  clientName: true,
  sector: true,
  location: true,
  completionStatus: true,
  cardImageUrl: true,
  bannerImageUrl: true,
} as const;

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 255) || 'project'
  );
}

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cdn: CdnService,
  ) {}

  async create(dto: CreateProjectDto, files: ProjectUploadFiles = {}) {
    if (!files.cardImage?.[0] && !dto.cardImageUrl?.trim()) {
      throw new BadRequestException('cardImage file is required');
    }

    const status = (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus;
    const media = await this.uploadMediaFiles(files);

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const slug = await this.resolveSlug(tx, dto.title, dto.slug);

        return tx.project.create({
          data: {
            title: dto.title.trim(),
            slug,
            category: dto.category.trim(),
            clientName: dto.clientName?.trim(),
            location: dto.location?.trim(),
            sector: dto.sector?.trim(),
            completionStatus: dto.completionStatus?.trim(),
            serviceScope: dto.serviceScope?.trim(),
            shortDescription: dto.shortDescription?.trim(),
            cardImageUrl: media.cardUrl ?? dto.cardImageUrl!.trim(),
            bannerImageUrl:
              media.bannerUrl ?? dto.bannerImageUrl?.trim() ?? null,
            galleryImages: [...(dto.galleryImages ?? []), ...media.galleryUrls],
            sections: (dto.sections ?? []) as Prisma.InputJsonValue,
            metaTitle: nullableTrim(dto.metaTitle) ?? null,
            metaDescription: nullableTrim(dto.metaDescription) ?? null,
            status,
          },
        });
      });

      return this.serialize(created);
    } catch (error) {
      await this.deleteFromCdnSafe(media.uploadedUrls);
      throw error;
    }
  }

  findAll(query: QueryProjectsDto) {
    const where: Prisma.ProjectWhereInput = {};
    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    return this.listProjects(
      where,
      query,
      query.onlyDeleted
        ? [{ deletedAt: 'desc' }, { createdAt: 'desc' }]
        : undefined,
    );
  }

  findAllPublished(query: QueryProjectsDto) {
    return this.listProjects(
      { status: PrismaContentStatus.published, deletedAt: null },
      query,
      [{ createdAt: 'desc' }],
      PUBLIC_PROJECT_LIST_SELECT,
    );
  }

  async findOne(id: string) {
    return this.serialize(await this.findActiveRow(id));
  }

  async findPublishedBySlug(slug: string, limit = 3, page = 1) {
    const project = await this.prisma.project.findFirst({
      where: {
        slug,
        status: PrismaContentStatus.published,
        deletedAt: null,
      },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 3;
    const safePage = Number.isFinite(page) && page > 0 ? page : 1;

    const relatedOrder: Prisma.ProjectOrderByWithRelationInput[] = [
      { createdAt: 'desc' },
    ];
    const sameCategoryWhere: Prisma.ProjectWhereInput = {
      id: { not: project.id },
      category: { equals: project.category, mode: 'insensitive' },
      status: PrismaContentStatus.published,
      deletedAt: null,
    };

    const sameCategory = await this.listProjects(
      sameCategoryWhere,
      { page: safePage, limit: safeLimit },
      relatedOrder,
      PUBLIC_PROJECT_LIST_SELECT,
    );

    let related = sameCategory;
    if (sameCategory.data.length < safeLimit) {
      const remaining = safeLimit - sameCategory.data.length;
      const otherSkip = Math.max(
        0,
        (safePage - 1) * safeLimit - sameCategory.meta.total,
      );
      const others = await this.listProjects(
        {
          id: { not: project.id },
          NOT: { category: { equals: project.category, mode: 'insensitive' } },
          status: PrismaContentStatus.published,
          deletedAt: null,
        },
        { page: safePage, limit: remaining },
        relatedOrder,
        PUBLIC_PROJECT_LIST_SELECT,
        otherSkip,
      );
      related = buildPaginatedResult(
        [...sameCategory.data, ...others.data],
        sameCategory.meta.total + others.meta.total,
        safePage,
        safeLimit,
      );
    }

    return {
      ...this.serialize(project),
      related,
    };
  }

  async update(
    id: string,
    dto: UpdateProjectDto,
    files: ProjectUploadFiles = {},
  ) {
    const existing = await this.findActiveRow(id);
    const { mediaData, uploadedUrls, oldUrlsToDelete } =
      await this.prepareMediaUpdate(existing, dto, files);

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        const slug =
          dto.slug !== undefined
            ? await this.resolveSlug(
                tx,
                dto.title ?? existing.title,
                dto.slug,
                id,
              )
            : undefined;
        return tx.project.update({
          where: { id },
          data: {
            title: dto.title?.trim(),
            slug,
            category: dto.category?.trim(),
            clientName: nullableTrim(dto.clientName),
            location: nullableTrim(dto.location),
            sector: nullableTrim(dto.sector),
            completionStatus: nullableTrim(dto.completionStatus),
            serviceScope: nullableTrim(dto.serviceScope),
            shortDescription: nullableTrim(dto.shortDescription),
            metaTitle: nullableTrim(dto.metaTitle),
            metaDescription: nullableTrim(dto.metaDescription),
            ...(dto.sections !== undefined
              ? { sections: dto.sections as Prisma.InputJsonValue }
              : {}),
            status: dto.status as PrismaContentStatus | undefined,
            ...mediaData,
          },
        });
      });

      await this.deleteFromCdnSafe(oldUrlsToDelete);
      return this.serialize(updated);
    } catch (error) {
      await this.deleteFromCdnSafe(uploadedUrls);
      throw error;
    }
  }

  async remove(id: string) {
    await this.findActiveRow(id);
    await this.prisma.project.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const restored = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.project.findUnique({ where: { id } });
      if (!existing) {
        throw new NotFoundException('Project not found');
      }
      if (!existing.deletedAt) {
        throw new BadRequestException('Project is not deleted');
      }
      return tx.project.update({
        where: { id },
        data: { deletedAt: null },
      });
    });

    return this.serialize(restored);
  }

  private async findActiveRow(id: string): Promise<Project> {
    const project = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  private async uploadMediaFiles(files: ProjectUploadFiles) {
    const cardFile = files.cardImage?.[0];
    const bannerFile = files.bannerImage?.[0];
    const galleryFiles = files.galleryImages ?? [];

    const [cardUrl, bannerUrl, galleryUrls] = await Promise.all([
      cardFile
        ? this.cdn.upload(cardFile, 'projects/cards', 'image')
        : Promise.resolve(undefined),
      bannerFile
        ? this.cdn.upload(bannerFile, 'projects/banners', 'image')
        : Promise.resolve(undefined),
      Promise.all(
        galleryFiles.map((file) =>
          this.cdn.upload(file, 'projects/gallery', 'image'),
        ),
      ),
    ]);

    const uploadedUrls = [
      ...(cardUrl ? [cardUrl] : []),
      ...(bannerUrl ? [bannerUrl] : []),
      ...galleryUrls,
    ];

    return { cardUrl, bannerUrl, galleryUrls, uploadedUrls };
  }

  private async prepareMediaUpdate(
    existing: Project,
    dto: UpdateProjectDto,
    files: ProjectUploadFiles,
  ) {
    const media = await this.uploadMediaFiles(files);
    const oldUrlsToDelete: string[] = [];
    const mediaData: Pick<
      Prisma.ProjectUpdateInput,
      'cardImageUrl' | 'bannerImageUrl' | 'galleryImages'
    > = {};

    if (media.cardUrl) {
      mediaData.cardImageUrl = media.cardUrl;
      if (existing.cardImageUrl !== media.cardUrl) {
        oldUrlsToDelete.push(existing.cardImageUrl);
      }
    } else if (dto.cardImageUrl !== undefined) {
      mediaData.cardImageUrl = dto.cardImageUrl.trim();
    }

    if (media.bannerUrl) {
      mediaData.bannerImageUrl = media.bannerUrl;
      if (
        existing.bannerImageUrl &&
        existing.bannerImageUrl !== media.bannerUrl
      ) {
        oldUrlsToDelete.push(existing.bannerImageUrl);
      }
    } else if (dto.bannerImageUrl !== undefined) {
      const nextBannerUrl = nullableTrim(dto.bannerImageUrl);
      mediaData.bannerImageUrl = nextBannerUrl;
      if (
        existing.bannerImageUrl &&
        existing.bannerImageUrl !== nextBannerUrl
      ) {
        oldUrlsToDelete.push(existing.bannerImageUrl);
      }
    }

    if (dto.galleryImages !== undefined || media.galleryUrls.length > 0) {
      const existingGallery = Array.isArray(existing.galleryImages)
        ? (existing.galleryImages as string[])
        : [];
      const keptGallery = dto.galleryImages ?? existingGallery;

      if (dto.galleryImages !== undefined) {
        const keptSet = new Set(keptGallery);
        oldUrlsToDelete.push(
          ...existingGallery.filter((url) => !keptSet.has(url)),
        );
      }
      mediaData.galleryImages = [...keptGallery, ...media.galleryUrls];
    }

    return { mediaData, uploadedUrls: media.uploadedUrls, oldUrlsToDelete };
  }

  private async listProjects(
    baseWhere: Prisma.ProjectWhereInput,
    query: QueryProjectsDto,
    orderBy: Prisma.ProjectOrderByWithRelationInput[] = [{ createdAt: 'desc' }],
    select?: Prisma.ProjectSelect,
    skipOverride?: number,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = skipOverride ?? (page - 1) * limit;
    const where: Prisma.ProjectWhereInput = { ...baseWhere };

    if (query.category?.trim()) {
      where.category = query.category.trim();
    }
    if (query.search?.trim()) {
      const term = query.search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { slug: { contains: term, mode: 'insensitive' } },
        { category: { contains: term, mode: 'insensitive' } },
        { clientName: { contains: term, mode: 'insensitive' } },
        { location: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        ...(select ? { select } : {}),
      }),
      this.prisma.project.count({ where }),
    ]);

    return buildPaginatedResult(
      select
        ? items.map((item) => ({
            id: item.id,
            title: item.title,
            slug: item.slug,
            category: item.category,
            clientName: item.clientName ?? null,
            sector: item.sector ?? null,
            location: item.location ?? null,
            completionStatus: item.completionStatus ?? null,
            cardImageUrl: item.cardImageUrl,
            bannerImageUrl: item.bannerImageUrl ?? null,
          }))
        : items.map((item) => this.serialize(item as Project)),
      total,
      page,
      limit,
    );
  }

  private async resolveSlug(
    tx: Prisma.TransactionClient,
    title: string,
    requestedSlug?: string,
    ignoreId?: string,
  ): Promise<string> {
    if (requestedSlug?.trim()) {
      const explicit = slugify(requestedSlug);
      const conflict = await tx.project.findUnique({
        where: { slug: explicit },
        select: { id: true },
      });
      if (conflict && conflict.id !== ignoreId) {
        throw new ConflictException(
          `Project with slug "${explicit}" already exists`,
        );
      }
      return explicit;
    }

    const base = slugify(title);
    let candidate = base;
    let suffix = 1;
    while (true) {
      const existing = await tx.project.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });
      if (!existing || existing.id === ignoreId) {
        return candidate;
      }
      suffix += 1;
      candidate = `${base.slice(0, 240)}-${suffix}`;
    }
  }

  private async deleteFromCdnSafe(urls: string[]) {
    if (urls.length === 0) return;
    await Promise.allSettled(urls.map((url) => this.cdn.delete(url)));
  }

  private serialize(project: Project) {
    return {
      ...project,
      galleryImages: Array.isArray(project.galleryImages)
        ? (project.galleryImages as string[])
        : [],
      sections: Array.isArray(project.sections) ? project.sections : [],
    };
  }
}
