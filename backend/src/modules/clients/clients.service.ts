import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContentStatus as PrismaContentStatus, Prisma } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ClientQueryDto } from './dto/client-query.dto';
import {
  CreateClientMultipartDto,
  UpdateClientMultipartDto,
} from './dto/client-multipart.dto';

export type ClientFiles = {
  logo?: CdnFile;
};

export type ClientUploadedFiles = {
  logo?: CdnFile[];
};

@Injectable()
export class ClientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cdn: CdnService,
  ) {}

  async create(dto: CreateClientMultipartDto, files?: ClientFiles) {
    if (!files?.logo) {
      throw new BadRequestException('A logo file is required.');
    }

    const status = dto.status as PrismaContentStatus;
    const order = dto.displayOrder;

    if (order < 1) {
      throw new BadRequestException('Invalid display order');
    }
    if (status === PrismaContentStatus.published) {
      await this.assertPublishedDisplayOrderAvailable(this.prisma, order);
    }

    const uploadedUrl = await this.cdn.upload(files.logo, 'clients', 'image');
    try {
      return await this.prisma.$transaction(async (tx) => {
        if (status === PrismaContentStatus.published) {
          await this.assertPublishedDisplayOrderAvailable(tx, order);
        }

        return tx.client.create({
          data: {
            name: dto.name.trim(),
            logoUrl: uploadedUrl,
            displayOrder: order,
            status,
          },
        });
      });
    } catch (error) {
      await Promise.allSettled([this.cdn.delete(uploadedUrl)]);
      throw error;
    }
  }

  private async assertPublishedDisplayOrderAvailable(
    tx: Prisma.TransactionClient | PrismaService,
    displayOrder: number,
    ignoreId?: string,
  ) {
    const existing = await tx.client.findFirst({
      where: {
        displayOrder,
        status: PrismaContentStatus.published,
        deletedAt: null,
        ...(ignoreId ? { id: { not: ignoreId } } : {}),
      },
      select: { id: true },
    });
    if (existing) {
      throw new BadRequestException(
        `Display order ${displayOrder} is already in use by another published client.`,
      );
    }
  }

  async findAll(query: ClientQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ClientWhereInput = {};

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
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const orderBy: Prisma.ClientOrderByWithRelationInput[] = query.onlyDeleted
      ? [{ deletedAt: 'desc' }, { createdAt: 'desc' }]
      : [{ displayOrder: 'asc' }, { createdAt: 'desc' }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.client.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.client.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  findDeleted(query: ClientQueryDto) {
    return this.findAll({
      ...query,
      onlyDeleted: true,
    });
  }

  findPublished(query: ClientQueryDto) {
    return this.findAll({
      ...query,
      status: ContentStatus.PUBLISHED,
      includeDeleted: false,
      onlyDeleted: false,
    });
  }

  async findOne(id: string) {
    const client = await this.prisma.client.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!client) {
      throw new NotFoundException(`Client not found for id "${id}"`);
    }

    return client;
  }

  async update(id: string, dto: UpdateClientMultipartDto, files?: ClientFiles) {
    const existing = await this.findOne(id);

    const { name, status, ...rest } = dto;
    const nextStatus =
      (dto.status as PrismaContentStatus | undefined) ?? existing.status;
    const nextOrder = dto.displayOrder ?? existing.displayOrder;

    if (nextStatus === PrismaContentStatus.published) {
      await this.assertPublishedDisplayOrderAvailable(
        this.prisma,
        nextOrder,
        id,
      );
    }

    let uploadedUrl: string | undefined;
    let oldUrlToDelete: string | undefined;
    if (files?.logo) {
      uploadedUrl = await this.cdn.upload(files.logo, 'clients', 'image');
      oldUrlToDelete = existing.logoUrl;
    }
    const updatedLogoUrl = uploadedUrl ?? existing.logoUrl;

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        if (nextStatus === PrismaContentStatus.published) {
          await this.assertPublishedDisplayOrderAvailable(tx, nextOrder, id);
        }
        return tx.client.update({
          where: { id },
          data: {
            ...rest,
            ...(name !== undefined ? { name: name.trim() } : {}),
            logoUrl: updatedLogoUrl,
            ...(status !== undefined
              ? { status: status as PrismaContentStatus }
              : {}),
          },
        });
      });
      if (oldUrlToDelete && oldUrlToDelete !== updatedLogoUrl) {
        await Promise.allSettled([this.cdn.delete(oldUrlToDelete)]);
      }
      return updated;
    } catch (error) {
      if (uploadedUrl) {
        await Promise.allSettled([this.cdn.delete(uploadedUrl)]);
      }
      throw error;
    }
  }

  async remove(id: string) {
    const existing = await this.findOne(id);

    await this.prisma.$transaction(async (tx) => {
      await tx.client.update({
        where: { id },
        data: {
          deletedAt: new Date(),
        },
      });

      await tx.client.updateMany({
        where: {
          deletedAt: null,
          displayOrder: {
            gt: existing.displayOrder,
          },
        },
        data: {
          displayOrder: { decrement: 1 },
        },
      });
    });
  }

  async restore(id: string) {
    const existing = await this.prisma.client.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Client not found for id "${id}"`);
    }

    if (!existing.deletedAt) {
      throw new BadRequestException('Client is not deleted');
    }

    return this.prisma.$transaction(async (tx) => {
      if (existing.status === PrismaContentStatus.published) {
        await this.assertPublishedDisplayOrderAvailable(
          tx,
          existing.displayOrder,
          id,
        );
      }
      return tx.client.update({
        where: { id },
        data: {
          deletedAt: null,
        },
      });
    });
  }
}
