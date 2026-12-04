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
    const cardFile = files.cardImage?.[0];
    const bannerFile = files.bannerImage?.[0];
    const galleryFiles = files.galleryImages ?? [];

    if (!cardFile && !dto.cardImageUrl?.trim()) {
      throw new BadRequestException('cardImage file is required');
    }

    const slug = await this.resolveSlug(dto.title, dto.slug);

    const [cardImageUrl, bannerImageUrl, uploadedGallery] = await Promise.all([
      cardFile
        ? this.cdn.upload(cardFile, 'projects/cards', 'image')
        : Promise.resolve(dto.cardImageUrl!.trim()),
      bannerFile
        ? this.cdn.upload(bannerFile, 'projects/banners', 'image')
        : Promise.resolve(dto.bannerImageUrl?.trim() ?? null),
      Promise.all(
        galleryFiles.map((file) =>
          this.cdn.upload(file, 'projects/gallery', 'image'),
        ),
      ),
    ]);

    const uploadedUrls = [
      ...(cardFile ? [cardImageUrl] : []),
      ...(bannerFile && bannerImageUrl ? [bannerImageUrl] : []),
      ...uploadedGallery,
    ];
    const galleryImages = [...(dto.galleryImages ?? []), ...uploadedGallery];

    try {
      const created = await this.prisma.project.create({
        data: {
          title: dto.title.trim(),
          slug,
          category: dto.category.trim(),
          clientName: dto.clientName?.trim(),
          location: dto.location?.trim(),
          serviceScope: dto.serviceScope?.trim(),
          projectCostCrore:
            dto.projectCostCrore !== undefined ? dto.projectCostCrore : null,
          shortDescription: dto.shortDescription?.trim(),
          content: dto.content,
          cardImageUrl,
          bannerImageUrl,
          galleryImages,
          isFeatured: dto.isFeatured ?? false,
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      });

      return this.serialize(created);
    } catch (error) {
      await this.deleteFromCdnSafe(uploadedUrls);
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
    const where: Prisma.ProjectWhereInput = {
      status: PrismaContentStatus.published,
      deletedAt: null,
    };
    return this.listProjects(where, query);
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return this.serialize(project);
  }

  async findPublishedBySlug(slug: string) {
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
    return this.serialize(project);
  }

  async update(
    id: string,
    dto: UpdateProjectDto,
    files: ProjectUploadFiles = {},
  ) {
    const existing = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Project not found');
    }

    const cardFile = files.cardImage?.[0];
    const bannerFile = files.bannerImage?.[0];
    const galleryFiles = files.galleryImages ?? [];

    const data: Prisma.ProjectUpdateInput = {};

    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.slug !== undefined) {
      data.slug = await this.resolveSlug(
        dto.title ?? existing.title,
        dto.slug,
        id,
      );
    }
    if (dto.category !== undefined) data.category = dto.category.trim();
    if (dto.clientName !== undefined) {
      data.clientName = dto.clientName?.trim() || null;
    }
    if (dto.location !== undefined) {
      data.location = dto.location?.trim() || null;
    }
    if (dto.serviceScope !== undefined) {
      data.serviceScope = dto.serviceScope?.trim() || null;
    }
    if (dto.projectCostCrore !== undefined) {
      data.projectCostCrore = dto.projectCostCrore;
    }
    if (dto.shortDescription !== undefined) {
      data.shortDescription = dto.shortDescription?.trim() || null;
    }
    if (dto.content !== undefined) data.content = dto.content;

    const uploadedUrls: string[] = [];
    const oldUrlsToDelete: string[] = [];

    if (cardFile) {
      const uploadedCardUrl = await this.cdn.upload(
        cardFile,
        'projects/cards',
        'image',
      );
      uploadedUrls.push(uploadedCardUrl);
      data.cardImageUrl = uploadedCardUrl;
      if (existing.cardImageUrl !== uploadedCardUrl) {
        oldUrlsToDelete.push(existing.cardImageUrl);
      }
    } else if (dto.cardImageUrl !== undefined) {
      data.cardImageUrl = dto.cardImageUrl.trim();
    }

    if (bannerFile) {
      const uploadedBannerUrl = await this.cdn.upload(
        bannerFile,
        'projects/banners',
        'image',
      );
      uploadedUrls.push(uploadedBannerUrl);
      data.bannerImageUrl = uploadedBannerUrl;
      if (
        existing.bannerImageUrl &&
        existing.bannerImageUrl !== uploadedBannerUrl
      ) {
        oldUrlsToDelete.push(existing.bannerImageUrl);
      }
    } else if (dto.bannerImageUrl !== undefined) {
      data.bannerImageUrl = dto.bannerImageUrl?.trim() || null;
    }

    if (dto.galleryImages !== undefined || galleryFiles.length > 0) {
      const existingGallery = Array.isArray(existing.galleryImages)
        ? (existing.galleryImages as string[])
        : [];
      const keptGallery =
        dto.galleryImages !== undefined ? dto.galleryImages : existingGallery;

      if (dto.galleryImages !== undefined) {
        const keptSet = new Set(keptGallery);
        oldUrlsToDelete.push(
          ...existingGallery.filter((url) => !keptSet.has(url)),
        );
      }

      const uploadedGallery = await Promise.all(
        galleryFiles.map((file) =>
          this.cdn.upload(file, 'projects/gallery', 'image'),
        ),
      );
      uploadedUrls.push(...uploadedGallery);

      data.galleryImages = [...keptGallery, ...uploadedGallery];
    }

    if (dto.isFeatured !== undefined) data.isFeatured = dto.isFeatured;
    if (dto.displayOrder !== undefined) data.displayOrder = dto.displayOrder;
    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    let updated: Project;
    try {
      updated = await this.prisma.project.update({
        where: { id },
        data,
      });
    } catch (error) {
      await this.deleteFromCdnSafe(uploadedUrls);
      throw error;
    }

    await this.deleteFromCdnSafe(oldUrlsToDelete);

    return this.serialize(updated);
  }

  async remove(id: string) {
    const existing = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Project not found');
    }
    await this.prisma.project.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Project not found');
    }
    if (!existing.deletedAt) {
      throw new BadRequestException('Project is not deleted');
    }
    const restored = await this.prisma.project.update({
      where: { id },
      data: { deletedAt: null },
    });
    return this.serialize(restored);
  }

  private async listProjects(
    baseWhere: Prisma.ProjectWhereInput,
    query: QueryProjectsDto,
    orderBy: Prisma.ProjectOrderByWithRelationInput[] = [
      { displayOrder: 'asc' },
      { createdAt: 'desc' },
    ],
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.ProjectWhereInput = { ...baseWhere };

    if (query.category?.trim()) {
      where.category = query.category.trim();
    }
    if (query.isFeatured !== undefined) {
      where.isFeatured = query.isFeatured;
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
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.project.count({ where }),
    ]);

    return buildPaginatedResult(
      items.map((item) => this.serialize(item)),
      total,
      page,
      limit,
    );
  }

  private async resolveSlug(
    title: string,
    requestedSlug?: string,
    ignoreId?: string,
  ): Promise<string> {
    if (requestedSlug?.trim()) {
      const explicit = slugify(requestedSlug);
      const conflict = await this.prisma.project.findUnique({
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
      const existing = await this.prisma.project.findUnique({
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
      projectCostCrore:
        project.projectCostCrore !== null
          ? Number(project.projectCostCrore)
          : null,
      galleryImages: Array.isArray(project.galleryImages)
        ? (project.galleryImages as string[])
        : [],
    };
  }
}
