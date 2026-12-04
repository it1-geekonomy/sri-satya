import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ContentStatus as PrismaContentStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { QueryTeamDto } from './dto/query-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';

const CDN_FOLDER = 'teams';

@Injectable()
export class TeamsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(dto: CreateTeamDto, file?: CdnFile) {
    let teamImageUrl: string;
    if (file) {
      teamImageUrl = await this.cdnService.upload(file, CDN_FOLDER, 'image');
    } else if (dto.teamImageUrl) {
      teamImageUrl = dto.teamImageUrl;
    } else {
      throw new BadRequestException(
        'Either an image file or teamImageUrl is required.',
      );
    }

    return this.prisma.team.create({
      data: {
        fullName: dto.fullName,
        designation: dto.designation,
        teamImageUrl,
        displayOrder: dto.displayOrder ?? 1,
        status: (dto.status ?? 'draft') as PrismaContentStatus,
      },
    });
  }

  findAllPublic() {
    return this.prisma.team.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findAll(query: QueryTeamDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where: Prisma.TeamWhereInput = {};
    if (query.status) where.status = query.status as PrismaContentStatus;
    if (query.onlyDeleted) where.deletedAt = { not: null };
    else if (!query.includeDeleted) where.deletedAt = null;

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { designation: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.TeamOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }]
      : [{ displayOrder: 'asc' }, { createdAt: 'desc' }];

    const [data, total] = await this.prisma.$transaction([
      this.prisma.team.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.team.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, limit);
  }

  findDeleted(query: PaginationQueryDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string) {
    const member = await this.prisma.team.findFirst({
      where: { id, deletedAt: null },
    });
    if (!member) throw new NotFoundException('Team member not found');
    return member;
  }

  async update(id: string, dto: UpdateTeamDto, file?: CdnFile) {
    const existing = await this.findOne(id);

    const data: Prisma.TeamUpdateInput = {
      fullName: dto.fullName,
      designation: dto.designation,
      displayOrder: dto.displayOrder,
      status: dto.status as PrismaContentStatus | undefined,
      teamImageUrl: file
        ? await this.cdnService.upload(file, CDN_FOLDER, 'image')
        : dto.teamImageUrl,
    };

    const updated = await this.prisma.team.update({ where: { id }, data });

    // invariant: delete the old CDN object only after the DB points at the new one.
    if (file && existing.teamImageUrl !== updated.teamImageUrl) {
      await this.cdnService.delete(existing.teamImageUrl);
    }

    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.team.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.team.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) throw new NotFoundException('Deleted team member not found');

    return this.prisma.team.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
