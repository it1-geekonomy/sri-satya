import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContentStatus, Prisma } from '@prisma/client';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCertificationDto } from './dto/create-certification.dto';
import { QueryCertificationsDto } from './dto/query-certifications.dto';
import { UpdateCertificationDto } from './dto/update-certification.dto';

const orderBy: Prisma.CertificationOrderByWithRelationInput[] = [
  { displayOrder: 'asc' },
  { id: 'asc' },
];

@Injectable()
export class CertificationsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateCertificationDto) {
    return this.prisma.certification.create({ data: dto });
  }

  async findAll({
    page = 1,
    limit = 20,
    search,
    status,
    includeDeleted,
    onlyDeleted,
  }: QueryCertificationsDto) {
    const where: Prisma.CertificationWhereInput = { status };
    if (onlyDeleted) where.deletedAt = { not: null };
    else if (!includeDeleted) where.deletedAt = null;
    const term = search?.trim();
    if (term) {
      const filter = { contains: term, mode: Prisma.QueryMode.insensitive };
      where.OR = [{ title: filter }, { subTitle: filter }];
    }
    const [items, total] = await this.prisma.$transaction([
      this.prisma.certification.findMany({
        where,
        orderBy: onlyDeleted ? [{ deletedAt: 'desc' }, { id: 'asc' }] : orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.certification.count({ where }),
    ]);
    return buildPaginatedResult(items, total, page, limit);
  }

  findPublic() {
    return this.prisma.certification.findMany({
      where: { status: ContentStatus.published, deletedAt: null },
      orderBy,
    });
  }

  async findOne(id: string) {
    const record = await this.prisma.certification.findUnique({
      where: { id, deletedAt: null },
    });
    if (!record) throw new NotFoundException('Certification not found');
    return record;
  }

  update(id: string, dto: UpdateCertificationDto) {
    return this.updateActive(id, dto);
  }

  remove(id: string) {
    return this.updateActive(id, { deletedAt: new Date() });
  }

  async restore(id: string) {
    const result = await this.prisma.certification.updateManyAndReturn({
      where: { id, deletedAt: { not: null } },
      data: { deletedAt: null },
    });
    if (result.length) return result[0];
    await this.findOne(id);
    throw new BadRequestException('Certification is not deleted');
  }

  private async updateActive(
    id: string,
    data: Prisma.CertificationUpdateInput,
  ) {
    try {
      return await this.prisma.certification.update({
        where: { id, deletedAt: null },
        data,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Certification not found');
      }
      throw error;
    }
  }
}
