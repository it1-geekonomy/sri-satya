import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentStatus as PrismaContentStatus,
  Prisma,
  type Blog,
} from '@prisma/client';
import { nullableTrim } from '../../common/dto/dto-transforms';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { QueryBlogsDto } from './dto/query-blogs.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

const CDN_FOLDER = 'blogs';
const MAX_SLUG_LENGTH = 255;

const PUBLIC_BLOG_CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  category: true,
  blogDate: true,
  shortDescription: true,
  cardImageUrl: true,
  bannerImageUrl: true,
  contentImageUrl: true,
} as const satisfies Prisma.BlogSelect;

export interface BlogUploadFiles {
  cardImage?: CdnFile[];
  bannerImage?: CdnFile[];
  contentImage?: CdnFile[];
}

@Injectable()
export class BlogsService {
  private readonly logger = new Logger(BlogsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(dto: CreateBlogDto, files?: BlogUploadFiles) {
    const cardFile = files?.cardImage?.[0];
    const bannerFile = files?.bannerImage?.[0];
    const contentFile = files?.contentImage?.[0];

    if (!cardFile) {
      throw new BadRequestException('cardImage file is required.');
    }

    const slug = await this.resolveSlug(dto.title, dto.slug);
    const uploadedUrls: string[] = [];

    try {
      const cardImageUrl = await this.uploadTracked(cardFile, uploadedUrls);
      const bannerImageUrl = bannerFile
        ? await this.uploadTracked(bannerFile, uploadedUrls)
        : null;
      const contentImageUrl = contentFile
        ? await this.uploadTracked(contentFile, uploadedUrls)
        : null;

      return await this.prisma.blog.create({
        data: {
          title: dto.title,
          slug,
          category: dto.category,
          blogDate: new Date(dto.blogDate),
          shortDescription: dto.shortDescription ?? null,
          contentBeforeImage: dto.contentBeforeImage ?? null,
          contentAfterImage: dto.contentAfterImage ?? null,
          contentImageUrl,
          cardImageUrl,
          bannerImageUrl,
          metaTitle: nullableTrim(dto.metaTitle) ?? null,
          metaDescription: nullableTrim(dto.metaDescription) ?? null,
          status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
        },
      });
    } catch (error) {
      await this.cleanupCdnUrls(uploadedUrls);
      this.rethrowKnownPrismaError(error);
    }
  }

  async findAll(query: QueryBlogsDto) {
    const where: Prisma.BlogWhereInput = this.buildFilterWhere(query);

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }

    const orderBy: Prisma.BlogOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }]
      : [{ blogDate: 'desc' }, { createdAt: 'desc' }];

    return this.paginateBlogs(where, orderBy, query.page, query.limit);
  }

  findDeleted(query: PaginationQueryDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  findAllPublic(query: QueryBlogsDto) {
    const where: Prisma.BlogWhereInput = {
      ...this.buildFilterWhere(query),
      deletedAt: null,
      status: PrismaContentStatus.published,
    };

    return this.paginateBlogs(
      where,
      [{ blogDate: 'desc' }, { createdAt: 'desc' }],
      query.page,
      query.limit,
      PUBLIC_BLOG_CARD_SELECT,
    );
  }

  async findPublishedBySlugWithRelated(slug: string, limit = 3, page = 1) {
    const blog = await this.prisma.blog.findFirst({
      where: {
        slug,
        deletedAt: null,
        status: PrismaContentStatus.published,
      },
    });
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }
    return this.attachRelatedBlogs(blog, limit, page);
  }

  private async attachRelatedBlogs(blog: Blog, limit = 3, page = 1) {
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 3;
    const safePage = Number.isFinite(page) && page > 0 ? page : 1;

    const relatedWhere: Prisma.BlogWhereInput = {
      id: { not: blog.id },
      category: { equals: blog.category, mode: 'insensitive' },
      deletedAt: null,
      status: PrismaContentStatus.published,
    };

    const related = await this.paginateBlogs(
      relatedWhere,
      [{ blogDate: 'desc' }, { createdAt: 'desc' }],
      safePage,
      safeLimit,
      PUBLIC_BLOG_CARD_SELECT,
    );

    return {
      ...blog,
      related,
    };
  }

  async findOne(id: string) {
    const blog = await this.prisma.blog.findFirst({
      where: { id, deletedAt: null },
    });
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }
    return blog;
  }

  async update(id: string, dto: UpdateBlogDto, files?: BlogUploadFiles) {
    const existing = await this.findOne(id);
    const data = await this.buildBlogUpdateData(id, dto, existing);
    const uploadedUrls: string[] = [];
    const urlsToDeleteAfterDb: string[] = [];

    try {
      return await this.uploadUpdateImagesAndSave(
        id,
        data,
        existing,
        files,
        uploadedUrls,
        urlsToDeleteAfterDb,
      );
    } catch (error) {
      await this.cleanupCdnUrls(uploadedUrls);
      this.rethrowKnownPrismaError(error);
    }
  }

  private async buildBlogUpdateData(
    id: string,
    dto: UpdateBlogDto,
    existing: Blog,
  ): Promise<Prisma.BlogUpdateInput> {
    const data: Prisma.BlogUpdateInput = {};

    if (dto.slug !== undefined) {
      data.slug = await this.resolveSlug(
        dto.title ?? existing.title,
        dto.slug,
        id,
      );
    }
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.blogDate !== undefined) data.blogDate = new Date(dto.blogDate);
    if (dto.shortDescription !== undefined) {
      data.shortDescription = nullableTrim(dto.shortDescription);
    }
    if (dto.contentBeforeImage !== undefined) {
      data.contentBeforeImage = nullableTrim(dto.contentBeforeImage);
    }
    if (dto.contentAfterImage !== undefined) {
      data.contentAfterImage = nullableTrim(dto.contentAfterImage);
    }
    if (dto.metaTitle !== undefined) {
      data.metaTitle = nullableTrim(dto.metaTitle);
    }
    if (dto.metaDescription !== undefined) {
      data.metaDescription = nullableTrim(dto.metaDescription);
    }
    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    return data;
  }

  private async uploadUpdateImagesAndSave(
    id: string,
    data: Prisma.BlogUpdateInput,
    existing: Blog,
    files: BlogUploadFiles | undefined,
    uploadedUrls: string[],
    urlsToDeleteAfterDb: string[],
  ) {
    const cardFile = files?.cardImage?.[0];
    const bannerFile = files?.bannerImage?.[0];
    const contentFile = files?.contentImage?.[0];

    if (cardFile) {
      const nextCardUrl = await this.uploadTracked(cardFile, uploadedUrls);
      data.cardImageUrl = nextCardUrl;
      if (existing.cardImageUrl !== nextCardUrl) {
        urlsToDeleteAfterDb.push(existing.cardImageUrl);
      }
    }

    if (bannerFile) {
      const nextBannerUrl = await this.uploadTracked(bannerFile, uploadedUrls);
      data.bannerImageUrl = nextBannerUrl;
      if (
        existing.bannerImageUrl &&
        existing.bannerImageUrl !== nextBannerUrl
      ) {
        urlsToDeleteAfterDb.push(existing.bannerImageUrl);
      }
    }

    if (contentFile) {
      const nextContentUrl = await this.uploadTracked(
        contentFile,
        uploadedUrls,
      );
      data.contentImageUrl = nextContentUrl;
      if (
        existing.contentImageUrl &&
        existing.contentImageUrl !== nextContentUrl
      ) {
        urlsToDeleteAfterDb.push(existing.contentImageUrl);
      }
    }

    const updated = await this.prisma.blog.update({ where: { id }, data });
    await this.cleanupCdnUrls(urlsToDeleteAfterDb);
    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.blog.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.blog.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException('Deleted blog not found');
    }

    return this.prisma.blog.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  private buildFilterWhere(query: QueryBlogsDto): Prisma.BlogWhereInput {
    const where: Prisma.BlogWhereInput = {};

    if (query.category) {
      where.category = { equals: query.category, mode: 'insensitive' };
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  private async paginateBlogs<TSelect extends Prisma.BlogSelect | undefined>(
    where: Prisma.BlogWhereInput,
    orderBy: Prisma.BlogOrderByWithRelationInput[],
    rawPage = 1,
    rawLimit = 20,
    select?: TSelect,
  ) {
    const page = rawPage;
    const limit = rawLimit;
    const skip = (page - 1) * limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.blog.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        ...(select ? { select } : {}),
      }),
      this.prisma.blog.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  private async resolveSlug(
    title: string,
    explicitSlug?: string,
    excludeId?: string,
  ): Promise<string> {
    if (explicitSlug !== undefined) {
      const normalized = this.slugify(explicitSlug);
      if (!normalized) {
        throw new BadRequestException(
          'Slug must contain at least one alphanumeric character.',
        );
      }

      const existing = await this.prisma.blog.findFirst({
        where: {
          slug: normalized,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException(`Blog slug "${normalized}" already exists`);
      }
      return normalized;
    }

    const base = this.slugify(title) || 'blog';
    let candidate = base;
    let suffix = 2;

    while (
      await this.prisma.blog.findFirst({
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

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, MAX_SLUG_LENGTH);
  }

  private async uploadTracked(
    file: CdnFile,
    uploadedUrls: string[],
  ): Promise<string> {
    const url = await this.cdnService.upload(file, CDN_FOLDER, 'image');
    uploadedUrls.push(url);
    return url;
  }

  private async cleanupCdnUrls(urls: string[]): Promise<void> {
    for (const url of urls) {
      try {
        await this.cdnService.delete(url);
      } catch (error) {
        this.logger.warn(
          `Failed to delete CDN object "${url}": ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  private rethrowKnownPrismaError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Blog with this slug already exists');
    }
    throw error;
  }
}
