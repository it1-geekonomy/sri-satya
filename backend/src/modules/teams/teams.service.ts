import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  ContentStatus as PrismaContentStatus,
  Team as PrismaTeam,
} from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { QueryTeamDto } from './dto/query-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';

const CDN_FOLDER = 'teams';

@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cdnService: CdnService,
  ) {}

  async create(dto: CreateTeamDto, file?: CdnFile): Promise<PrismaTeam> {
    if (!file) {
      throw new BadRequestException('Team member image file is required.');
    }

    const teamImageUrl = await this.cdnService.upload(
      file,
      CDN_FOLDER,
      'image',
    );

    try {
      const saved = await this.prisma.team.create({
        data: {
          fullName: dto.fullName,
          designation: dto.designation,
          teamImageUrl,
          displayOrder: dto.displayOrder ?? 1,
          status: (dto.status ?? 'draft') as PrismaContentStatus,
        },
      });
      this.logger.log(`Created team member with ID ${saved.id}`);
      return saved;
    } catch (err) {
      await this.cdnService.delete(teamImageUrl);
      throw err;
    }
  }

  findAllPublic(): Promise<PrismaTeam[]> {
    return this.prisma.team.findMany({
      where: { status: PrismaContentStatus.published, deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findAll(query: QueryTeamDto): Promise<PaginatedResult<PrismaTeam>> {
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

  findDeleted(query: PaginationQueryDto): Promise<PaginatedResult<PrismaTeam>> {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string): Promise<PrismaTeam> {
    const member = await this.prisma.team.findFirst({
      where: { id, deletedAt: null },
    });
    if (!member) {
      throw new NotFoundException(
        `Team member not found for id "${id}". Check the id and try again.`,
      );
    }
    return member;
  }

  async update(
    id: string,
    dto: UpdateTeamDto,
    file?: CdnFile,
  ): Promise<PrismaTeam> {
    const existing = await this.findOne(id);

    const uploadedUrl = file
      ? await this.cdnService.upload(file, CDN_FOLDER, 'image')
      : undefined;

    const data: Prisma.TeamUpdateInput = {
      fullName: dto.fullName,
      designation: dto.designation,
      displayOrder: dto.displayOrder,
      status: dto.status as PrismaContentStatus | undefined,
      teamImageUrl: uploadedUrl,
    };

    let updated: PrismaTeam;
    try {
      updated = await this.prisma.team.update({ where: { id }, data });
    } catch (err) {
      if (uploadedUrl) {
        await this.cdnService.delete(uploadedUrl);
      }
      throw err;
    }

    // invariant: delete the old CDN object only after the DB points at the new one.
    if (uploadedUrl && existing.teamImageUrl !== updated.teamImageUrl) {
      await this.cdnService.delete(existing.teamImageUrl);
      this.logger.log(`Replaced CDN photo for team member ID ${id}`);
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.team.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    this.logger.log(`Soft-deleted team member with ID ${id}`);
  }

  async restore(id: string): Promise<PrismaTeam> {
    const existing = await this.prisma.team.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException(
        `Deleted team member not found for id "${id}". Check the id and try again.`,
      );
    }

    const restored = await this.prisma.team.update({
      where: { id },
      data: { deletedAt: null },
    });
    this.logger.log(`Restored team member with ID ${id}`);
    return restored;
  }
}
