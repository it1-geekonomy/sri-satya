import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLeadsContactDto } from './dto/create-leads-contact.dto';
import { UpdateLeadsContactDto } from './dto/update-leads-contact.dto';

@Injectable()
export class LeadsContactService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateLeadsContactDto) {
    return this.prisma.leadsContact.create({
      data: {
        fullName: dto.fullName,
        email: dto.email.toLowerCase(),
        phone: dto.phone || null,
        message: dto.message,
      },
    });
  }

  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<Prisma.LeadsContactGetPayload<object>>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where: Prisma.LeadsContactWhereInput = {};

    if (query.onlyDeleted) {
      where.deletedAt = { not: null };
    } else if (!query.includeDeleted) {
      where.deletedAt = null;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.LeadsContactOrderByWithRelationInput[] =
      query.onlyDeleted ? [{ deletedAt: 'desc' }] : [{ createdAt: 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.leadsContact.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.leadsContact.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  findDeleted(query: PaginationQueryDto) {
    return this.findAll({ ...query, onlyDeleted: true });
  }

  async findOne(id: string) {
    const leadsContact = await this.prisma.leadsContact.findFirst({
      where: { id, deletedAt: null },
    });
    if (!leadsContact) {
      throw new NotFoundException('Lead contact not found');
    }
    return leadsContact;
  }

  async update(id: string, dto: UpdateLeadsContactDto) {
    await this.findOne(id);
    const data: Prisma.LeadsContactUpdateInput = {};

    if (dto.fullName !== undefined) data.fullName = dto.fullName;
    if (dto.email !== undefined) data.email = dto.email.toLowerCase();
    if (dto.phone !== undefined) data.phone = dto.phone || null;
    if (dto.message !== undefined) data.message = dto.message;

    return this.prisma.leadsContact.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.leadsContact.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.leadsContact.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      throw new NotFoundException('Deleted lead contact not found');
    }

    return this.prisma.leadsContact.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
}
