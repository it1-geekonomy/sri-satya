import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHomeBannerDto } from './dto/create-home-banner.dto';
import { QueryHomeBannerDto } from './dto/query-home-banner.dto';
import { UpdateHomeBannerDto } from './dto/update-home-banner.dto';

const CDN_FOLDER = 'home-banners';

@Injectable()
export class HomeBannersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(dto: CreateHomeBannerDto, file?: CdnFile) {
    let bannerImageUrl: string;
    if (file) {
      bannerImageUrl = await this.cdnService.upload(file, CDN_FOLDER, 'image');
    } else if (dto.bannerImageUrl?.trim()) {
      bannerImageUrl = dto.bannerImageUrl.trim();
    } else {
      throw new BadRequestException(
        'Either an image file or bannerImageUrl is required.',
      );
    }

    return this.prisma.homeBanner.create({
      data: {
        bannerImageUrl,
        displayOrder: dto.displayOrder ?? 1,
        status: (dto.status ?? 'draft') as PrismaContentStatus,
      },
    });
  }

  findAllPublic() {
    return this.prisma.homeBanner.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findAll(query: QueryHomeBannerDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: {
      status?: PrismaContentStatus;
      deletedAt?: null | { not: null };
    } = {};

    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    const orderBy = query.onlyDeleted
      ? [{ deletedAt: 'desc' as const }]
      : [{ displayOrder: 'asc' as const }, { createdAt: 'desc' as const }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.homeBanner.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.homeBanner.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  findDeleted(query: PaginationQueryDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string) {
    const banner = await this.prisma.homeBanner.findFirst({
      where: { id, deletedAt: null },
    });
    if (!banner) {
      throw new NotFoundException('Home banner not found');
    }
    return banner;
  }

  async update(id: string, dto: UpdateHomeBannerDto, file?: CdnFile) {
    const existing = await this.findOne(id);

    const data: {
      bannerImageUrl?: string;
      displayOrder?: number;
      status?: PrismaContentStatus;
    } = {};

    if (dto.displayOrder !== undefined) {
      data.displayOrder = dto.displayOrder;
    }

    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    if (file) {
















      data.bannerImageUrl = await this.cdnService.upload(
        file,
        CDN_FOLDER,
        'image',
      );
    } else if (dto.bannerImageUrl !== undefined) {
      data.bannerImageUrl = dto.bannerImageUrl.trim();
    }

    const updated = await this.prisma.homeBanner.update({
      where: { id },
      data,
    });

    if (file && existing.bannerImageUrl !== updated.bannerImageUrl) {
      await this.cdnService.delete(existing.bannerImageUrl);
    }

    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.homeBanner.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.homeBanner.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException('Deleted home banner not found');
    }

    return this.prisma.homeBanner.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
