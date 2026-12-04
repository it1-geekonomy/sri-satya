import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  HomeBanner as PrismaHomeBanner,
  Prisma,
  ContentStatus as PrismaContentStatus,
} from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHomeBannerDto } from './dto/create-home-banner.dto';
import { QueryHomeBannerDto } from './dto/query-home-banner.dto';
import { UpdateHomeBannerDto } from './dto/update-home-banner.dto';

const CDN_FOLDER = 'home-banners';

@Injectable()
export class HomeBannersService {
  private readonly logger = new Logger(HomeBannersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(
    dto: CreateHomeBannerDto,
    file?: CdnFile,
  ): Promise<PrismaHomeBanner> {
    if (!file) {
      throw new BadRequestException('Banner image file is required.');
    }

    const bannerImageUrl = await this.cdnService.upload(
      file,
      CDN_FOLDER,
      'image',
    );

    try {
      const saved = await this.prisma.homeBanner.create({
        data: {
          bannerImageUrl,
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? 'draft') as PrismaContentStatus,
        },
      });
      this.logger.log(`Created home banner with ID ${saved.id}`);
      return saved;
    } catch (err) {
      await this.cdnService.delete(bannerImageUrl);
      throw err;
    }
  }

  findAllPublic(): Promise<PrismaHomeBanner[]> {
    return this.prisma.homeBanner.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findAll(
    query: QueryHomeBannerDto,
  ): Promise<PaginatedResult<PrismaHomeBanner>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.HomeBannerWhereInput = {};
    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }
    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    const orderBy: Prisma.HomeBannerOrderByWithRelationInput[] =
      query.onlyDeleted
        ? [{ deletedAt: 'desc' }]
        : [{ displayOrder: 'asc' }, { createdAt: 'desc' }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.homeBanner.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.homeBanner.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<PrismaHomeBanner>> {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string): Promise<PrismaHomeBanner> {
    const banner = await this.prisma.homeBanner.findFirst({
      where: { id, deletedAt: null },
    });
    if (!banner) {
      throw new NotFoundException(
        `Home banner not found for id "${id}". Check the id and try again.`,
      );
    }
    return banner;
  }

  async update(
    id: string,
    dto: UpdateHomeBannerDto,
    file?: CdnFile,
  ): Promise<PrismaHomeBanner> {
    const existing = await this.findOne(id);

    const data: Prisma.HomeBannerUpdateInput = {};

    if (dto.displayOrder !== undefined) {
      data.displayOrder = dto.displayOrder;
    }

    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    let uploadedUrl: string | undefined;
    if (file) {
      uploadedUrl = await this.cdnService.upload(file, CDN_FOLDER, 'image');
      data.bannerImageUrl = uploadedUrl;
    }

    let updated: PrismaHomeBanner;
    try {
      updated = await this.prisma.homeBanner.update({
        where: { id },
        data,
      });
    } catch (err) {
      if (uploadedUrl) {
        await this.cdnService.delete(uploadedUrl);
      }
      throw err;
    }

    if (uploadedUrl && existing.bannerImageUrl !== updated.bannerImageUrl) {
      await this.cdnService.delete(existing.bannerImageUrl);
      this.logger.log(`Replaced CDN banner image for home banner ID ${id}`);
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.homeBanner.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    this.logger.log(`Soft-deleted home banner with ID ${id}`);
  }

  async restore(id: string): Promise<PrismaHomeBanner> {
    const existing = await this.prisma.homeBanner.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted home banner not found for id "${id}". Check the id and try again.`,
      );
    }

    const restored = await this.prisma.homeBanner.update({
      where: { id },
      data: { deletedAt: null },
    });
    this.logger.log(`Restored home banner with ID ${id}`);
    return restored;
  }
}
