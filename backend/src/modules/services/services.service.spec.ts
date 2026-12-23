import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ContentStatus as PrismaContentStatus, Prisma } from '@prisma/client';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ServicesService } from './services.service';

describe('ServicesService', () => {
  let service: ServicesService;
  let callOrder: string[];
  let prismaMock: {
    $transaction: ReturnType<typeof mock.fn>;
    service: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      findUnique: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
    };
  };
  let cdnMock: {
    upload: ReturnType<typeof mock.fn>;
    delete: ReturnType<typeof mock.fn>;
  };

  const sampleImageFile: CdnFile = {
    originalname: 'industrial.webp',
    mimetype: 'image/webp',
    buffer: Buffer.from('img'),
    size: 3,
  };

  const baseService = {
    id: '11111111-1111-4111-8111-111111111111',
    serviceName: 'Industrial Construction',
    title: 'Industrial & Factory Construction',
    slug: 'industrial-factory-construction',
    shortDescription: 'Factory and industrial buildings',
    serviceImageUrl: 'https://cdn.example.com/services/old-industrial.webp',
    content: 'Industrial projects bring together large structures.',
    scopeItems: [
      {
        title: 'Factory and industrial buildings',
        description:
          'Civil construction for factory and industrial facilities.',
      },
    ],
    displayOrder: 1,
    metaTitle: 'Industrial Construction Meta Title',
    metaDescription: 'Industrial construction meta description',
    status: PrismaContentStatus.draft,
    createdAt: new Date('2026-12-08T10:00:00.000Z'),
    updatedAt: new Date('2026-12-08T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    callOrder = [];
    let uploadCounter = 0;

    prismaMock = {
      $transaction: mock.fn(async (arg: unknown) => {
        if (typeof arg === 'function') {
          return (arg as (tx: unknown) => unknown)(prismaMock);
        }
        return Promise.all(arg as Promise<unknown>[]);
      }),
      service: {
        create: mock.fn(async () => {
          callOrder.push('db.create');
          return baseService;
        }),
        findMany: mock.fn(async () => [baseService]),
        findUnique: mock.fn(async () => null),
        findFirst: mock.fn(async () => null),
        update: mock.fn(async () => {
          callOrder.push('db.update');
          return baseService;
        }),
        count: mock.fn(async () => 1),
      },
    };

    cdnMock = {
      upload: mock.fn(async (file: CdnFile) => {
        uploadCounter += 1;
        const url = `https://cdn.example.com/services/${uploadCounter}-${file.originalname}`;
        callOrder.push(`cdn.upload:${url}`);
        return url;
      }),
      delete: mock.fn(async (url?: string | null) => {
        callOrder.push(`cdn.delete:${url}`);
      }),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ServicesService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CdnService, useValue: cdnMock },
      ],
    }).compile();

    service = moduleRef.get(ServicesService);
  });

  describe('create', () => {
    it('auto-generates unique slug with suffix and serializes scopeItems', async () => {
      let checkCount = 0;
      prismaMock.service.findFirst.mock.mockImplementation(async () => {
        checkCount += 1;
        return checkCount === 1 ? { id: 'existing-id' } : null;
      });

      await service.create(
        {
          serviceName: '  Industrial Construction  ',
          title: 'Industrial & Factory Construction',
          scopeItems: [
            {
              title: '  Foundations  ',
              description: '  Structural frames and slabs.  ',
            },
          ],
          displayOrder: 2,
        },
        sampleImageFile,
      );

      const createArg = prismaMock.service.create.mock.calls[0]
        .arguments[0] as {
        data: Record<string, unknown>;
      };
      assert.equal(createArg.data.serviceName, 'Industrial Construction');
      assert.equal(createArg.data.slug, 'industrial-construction-2');
      assert.equal(createArg.data.displayOrder, 2);
      assert.equal(createArg.data.status, PrismaContentStatus.draft);
      assert.deepEqual(createArg.data.scopeItems, [
        {
          title: 'Foundations',
          description: 'Structural frames and slabs.',
        },
      ]);
      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/services/1-industrial.webp',
        'db.create',
      ]);
    });

    it('throws ConflictException when explicit slug exists and rolls back CDN upload', async () => {
      prismaMock.service.findFirst.mock.mockImplementation(async () => ({
        id: 'existing-id',
      }));

      await assert.rejects(
        () =>
          service.create(
            {
              serviceName: 'Industrial Construction',
              title: 'Industrial & Factory Construction',
              slug: 'industrial-construction',
            },
            sampleImageFile,
          ),
        ConflictException,
      );

      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/services/1-industrial.webp',
        'cdn.delete:https://cdn.example.com/services/1-industrial.webp',
      ]);
    });

    it('maps Prisma P2002 to ConflictException and cleans up uploaded image', async () => {
      prismaMock.service.create.mock.mockImplementation(async () => {
        callOrder.push('db.create:fail');
        throw new Prisma.PrismaClientKnownRequestError('Unique constraint', {
          code: 'P2002',
          clientVersion: '6.0.0',
        });
      });

      await assert.rejects(
        () =>
          service.create(
            {
              serviceName: 'Industrial Construction',
              title: 'Industrial & Factory Construction',
            },
            sampleImageFile,
          ),
        ConflictException,
      );

      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/services/1-industrial.webp',
        'db.create:fail',
        'cdn.delete:https://cdn.example.com/services/1-industrial.webp',
      ]);
    });
  });

  describe('findAll & findDeleted & findPublic', () => {
    it('excludes soft-deleted rows by default and supports status and search', async () => {
      await service.findAll({
        page: 2,
        limit: 5,
        status: ContentStatus.PUBLISHED,
        search: '  factory  ',
      });

      assert.deepEqual(prismaMock.service.findMany.mock.calls[0].arguments[0], {
        where: {
          deletedAt: null,
          status: PrismaContentStatus.published,
          OR: [
            { serviceName: { contains: 'factory', mode: 'insensitive' } },
            { title: { contains: 'factory', mode: 'insensitive' } },
            { slug: { contains: 'factory', mode: 'insensitive' } },
            { shortDescription: { contains: 'factory', mode: 'insensitive' } },
            { content: { contains: 'factory', mode: 'insensitive' } },
          ],
        },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: 5,
        take: 5,
      });
    });

    it('findDeleted queries onlyDeleted newest deletion first', async () => {
      await service.findDeleted({ page: 1, limit: 10 });

      assert.deepEqual(prismaMock.service.findMany.mock.calls[0].arguments[0], {
        where: { deletedAt: { not: null } },
        orderBy: [{ deletedAt: 'desc' }, { createdAt: 'desc' }],
        skip: 0,
        take: 10,
      });
    });

    it('findPublicDropdown returns published slugs, titles, and serviceNames ordered by displayOrder asc', async () => {
      const dropdownItems = [
        {
          slug: 'industrial-factory-construction',
          title: 'Industrial & Factory Construction',
          serviceName: 'Industrial Construction',
        },
        {
          slug: 'residential-construction',
          title: 'Residential & Multi-Storey Construction',
          serviceName: 'Residential Construction',
        },
      ];
      prismaMock.service.findMany.mock.mockImplementation(
        async () => dropdownItems,
      );

      const result = await service.findPublicDropdown();

      assert.deepEqual(result, dropdownItems);
      assert.deepEqual(prismaMock.service.findMany.mock.calls[0].arguments[0], {
        where: {
          deletedAt: null,
          status: PrismaContentStatus.published,
        },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
        select: {
          slug: true,
          title: true,
          serviceName: true,
        },
      });
    });
  });

  describe('findPublicBySlug & findOne', () => {
    it('returns published service with ordered related services', async () => {
      const relatedItem = {
        id: '22222222-2222-4222-8222-222222222222',
        serviceName: 'Residential Construction',
        title: 'Residential & Multi-Storey Construction',
        slug: 'residential-construction',
        shortDescription: null,
        serviceImageUrl: null,
        displayOrder: 2,
      };
      prismaMock.service.findFirst.mock.mockImplementation(async () => ({
        ...baseService,
        status: PrismaContentStatus.published,
      }));
      prismaMock.service.findMany.mock.mockImplementation(async () => [
        relatedItem,
      ]);

      const result = await service.findPublicBySlug(baseService.slug);

      assert.equal(result.slug, baseService.slug);
      assert.deepEqual(result.related, [relatedItem]);
      assert.deepEqual(prismaMock.service.findMany.mock.calls[0].arguments[0], {
        where: {
          id: { not: baseService.id },
          deletedAt: null,
          status: PrismaContentStatus.published,
        },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
        select: {
          id: true,
          serviceName: true,
          title: true,
          slug: true,
          shortDescription: true,
          serviceImageUrl: true,
          displayOrder: true,
        },
      });
    });

    it('throws NotFoundException when published slug or active id is missing', async () => {
      prismaMock.service.findFirst.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.findPublicBySlug('missing-slug'),
        NotFoundException,
      );
      await assert.rejects(
        () => service.findOne(baseService.id),
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('uploads new image, updates DB first, and deletes old CDN image afterwards', async () => {
      prismaMock.service.findFirst.mock.mockImplementation(
        async () => baseService,
      );

      await service.update(
        baseService.id,
        { title: 'Updated Service', displayOrder: 3 },
        sampleImageFile,
      );

      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/services/1-industrial.webp',
        'db.update',
        'cdn.delete:https://cdn.example.com/services/old-industrial.webp',
      ]);
    });

    it('keeps old CDN image and rolls back new upload if DB update fails', async () => {
      prismaMock.service.findFirst.mock.mockImplementation(
        async () => baseService,
      );
      prismaMock.service.update.mock.mockImplementation(async () => {
        callOrder.push('db.update:fail');
        throw new Error('DB update failed');
      });

      await assert.rejects(
        () =>
          service.update(
            baseService.id,
            { title: 'Updated Service' },
            sampleImageFile,
          ),
        /DB update failed/,
      );

      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/services/1-industrial.webp',
        'db.update:fail',
        'cdn.delete:https://cdn.example.com/services/1-industrial.webp',
      ]);
    });

    it('clears nullable fields like shortDescription and content when null is passed', async () => {
      prismaMock.service.findFirst.mock.mockImplementation(
        async () => baseService,
      );

      await service.update(baseService.id, {
        shortDescription: null,
        content: 'null',
        metaTitle: null,
        metaDescription: 'null',
      });

      const updateArg = prismaMock.service.update.mock.calls[0]
        .arguments[0] as {
        data: Record<string, unknown>;
      };
      assert.equal(updateArg.data.shortDescription, null);
      assert.equal(updateArg.data.content, null);
      assert.equal(updateArg.data.metaTitle, null);
      assert.equal(updateArg.data.metaDescription, null);
      assert.equal(updateArg.data.title, undefined);
    });
  });

  describe('remove & restore', () => {
    it('soft-deletes without deleting image from R2', async () => {
      prismaMock.service.findFirst.mock.mockImplementation(
        async () => baseService,
      );

      await service.remove(baseService.id);

      assert.equal(cdnMock.delete.mock.callCount(), 0);
      const updateArg = prismaMock.service.update.mock.calls[0]
        .arguments[0] as {
        where: { id: string };
        data: { deletedAt: Date };
      };
      assert.equal(updateArg.where.id, baseService.id);
      assert.ok(updateArg.data.deletedAt instanceof Date);
    });

    it('restores a deleted service and rejects missing or active services', async () => {
      prismaMock.service.findUnique.mock.mockImplementationOnce(
        async () => null,
      );
      await assert.rejects(
        () => service.restore(baseService.id),
        NotFoundException,
      );

      prismaMock.service.findUnique.mock.mockImplementationOnce(
        async () => baseService,
      );
      await assert.rejects(
        () => service.restore(baseService.id),
        BadRequestException,
      );

      prismaMock.service.findUnique.mock.mockImplementationOnce(async () => ({
        ...baseService,
        deletedAt: new Date(),
      }));
      await service.restore(baseService.id);
      assert.deepEqual(prismaMock.service.update.mock.calls[0].arguments[0], {
        where: { id: baseService.id },
        data: { deletedAt: null },
      });
    });
  });
});
