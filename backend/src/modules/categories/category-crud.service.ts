import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import {
  CreateCategoryDto,
  QueryCategoryDto,
  UpdateCategoryDto,
} from './dto/category.dto';

export interface CategoryDelegate {
  create(args: { data: { name: string } }): Promise<unknown>;
  findFirst(args: {
    where: Record<string, unknown>;
    select?: Record<string, boolean>;
  }): Promise<{ id: string; deletedAt?: Date | null } | null>;
  findUnique(args: {
    where: { id: string };
  }): Promise<{ id: string; deletedAt?: Date | null } | null>;
  findMany(args: {
    where: Record<string, unknown>;
    orderBy: Record<string, 'asc' | 'desc'>[];
    skip?: number;
    take?: number;
    select?: Record<string, boolean>;
  }): Promise<unknown[]>;
  count(args: { where: Record<string, unknown> }): Promise<number>;
  update(args: {
    where: { id: string };
    data: Record<string, unknown>;
  }): Promise<unknown>;
}

export class CategoryCrudService {
  constructor(
    private readonly delegate: CategoryDelegate,
    private readonly entityLabel: string,
  ) {}

  private async ensureUniqueName(name: string, excludeId?: string) {
    const existing = await this.delegate.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true, deletedAt: true },
    });

    if (existing && !existing.deletedAt) {
      throw new ConflictException(`${this.entityLabel} "${name}" already exists`);
    }

    return existing;
  }

  async create(dto: CreateCategoryDto) {
    const name = dto.name.trim();
    const softDeleted = await this.ensureUniqueName(name);

    if (softDeleted?.deletedAt) {
      return this.delegate.update({
        where: { id: softDeleted.id },
        data: { name, deletedAt: null },
      });
    }

    return this.delegate.create({ data: { name } });
  }

  async findAll(query: QueryCategoryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { deletedAt: null };
    const search = query.search?.trim();
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const [items, total] = await Promise.all([
      this.delegate.findMany({
        where,
        orderBy: [{ name: 'asc' }],
        skip,
        take: limit,
      }),
      this.delegate.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  async findPublic() {
    return this.delegate.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true },
      orderBy: [{ name: 'asc' }],
    });
  }

  async findDeleted(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = { deletedAt: { not: null } };
    const [items, total] = await Promise.all([
      this.delegate.findMany({
        where,
        orderBy: [{ deletedAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.delegate.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  async findOne(id: string) {
    const record = await this.delegate.findFirst({
      where: { id, deletedAt: null },
    });
    if (!record) {
      throw new NotFoundException(`${this.entityLabel} not found`);
    }
    return record;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOne(id);

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      await this.ensureUniqueName(name, id);
      data.name = name;
    }

    return this.delegate.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.delegate.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.delegate.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`${this.entityLabel} not found`);
    }
    if (!existing.deletedAt) {
      throw new BadRequestException(`${this.entityLabel} is not deleted`);
    }

    return this.delegate.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
