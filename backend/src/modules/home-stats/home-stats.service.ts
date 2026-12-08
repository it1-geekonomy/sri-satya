import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContentStatus as PrismaContentStatus, Prisma } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHomeStatDto } from './dto/create-home-stat.dto';
import { QueryHomeStatsDto } from './dto/query-home-stats.dto';
import { UpdateHomeStatDto } from './dto/update-home-stat.dto';

const MAX_HOME_STATS = 5;

@Injectable()
export class HomeStatsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureUnderLimit() {
    const activeCount = await this.prisma.homeStat.count({
      where: { deletedAt: null },
    });
    if (activeCount >= MAX_HOME_STATS) {
      throw new BadRequestException(
        `Maximum of ${MAX_HOME_STATS} home stats allowed. Delete an existing stat before adding or restoring another.`,
      );
    }
  }

  async create(dto: CreateHomeStatDto) {
    await this.ensureUnderLimit();

    return this.prisma.homeStat.create({
      data: {
        statValue: dto.statValue,
        label: dto.label,
        displayOrder: dto.displayOrder ?? 1,
        status: (dto.status ?? ContentStatus.DRAFT) as PrismaContentStatus,
      },
    });
  }

  async findAll(query: QueryHomeStatsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.HomeStatWhereInput = {};

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    if (query.status) {
      where.status = query.status as PrismaContentStatus;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { label: { contains: search, mode: 'insensitive' } },
        { statValue: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.HomeStatOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }]
      : [{ displayOrder: 'asc' }, { createdAt: 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.homeStat.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.homeStat.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  findDeleted(query: QueryHomeStatsDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  findPublic() {
    return this.prisma.homeStat.findMany({
      where: {
        deletedAt: null,
        status: PrismaContentStatus.published,
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      take: MAX_HOME_STATS,
    });
  }

  async findOne(id: string) {
    const stat = await this.prisma.homeStat.findFirst({
      where: { id, deletedAt: null },
    });
    if (!stat) {
      throw new NotFoundException('Home stat not found');
    }
    return stat;
  }

  async update(id: string, dto: UpdateHomeStatDto) {
    await this.findOne(id);

    const data: Prisma.HomeStatUpdateInput = {};
    if (dto.statValue !== undefined) data.statValue = dto.statValue;
    if (dto.label !== undefined) data.label = dto.label;
    if (dto.displayOrder !== undefined) data.displayOrder = dto.displayOrder;
    if (dto.status !== undefined) {
      data.status = dto.status as PrismaContentStatus;
    }

    return this.prisma.homeStat.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.homeStat.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.homeStat.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Home stat not found');
    }
    if (!existing.deletedAt) {
      throw new BadRequestException('Home stat is not deleted');
    }

    await this.ensureUnderLimit();

    return this.prisma.homeStat.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
