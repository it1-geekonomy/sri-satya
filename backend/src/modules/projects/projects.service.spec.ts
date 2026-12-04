import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ContentStatus as PrismaContentStatus, Prisma } from '@prisma/client';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ProjectsService } from './projects.service';

const makeFile = (name: string): CdnFile => ({
  originalname: name,
  mimetype: 'image/webp',
  buffer: Buffer.from('img'),
  size: 3,
});

const makeProjectRow = (overrides: Record<string, unknown> = {}) => ({
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Highway Corridor',
  slug: 'highway-corridor',
  category: 'Highways',
  clientName: 'NHAI',
  location: 'Karnataka',
  serviceScope: 'EPC',
  projectCostCrore: new Prisma.Decimal('245.50'),
  shortDescription: 'Short desc',
  content: 'Full content',
  cardImageUrl: 'https://cdn.example.com/projects/cards/card.webp',
  bannerImageUrl: 'https://cdn.example.com/projects/banners/banner.webp',
  galleryImages: ['https://cdn.example.com/projects/gallery/1.webp'],
  displayOrder: 1,
  status: PrismaContentStatus.draft,
  createdAt: new Date('2026-12-04T10:00:00.000Z'),
  updatedAt: new Date('2026-12-04T10:00:00.000Z'),
  deletedAt: null,
  ...overrides,
});

describe('ProjectsService', () => {
  let service: ProjectsService;
  let prismaMock: {
    project: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      findUnique: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      aggregate: ReturnType<typeof mock.fn>;
    };
    $transaction: ReturnType<typeof mock.fn>;
    $executeRaw: ReturnType<typeof mock.fn>;
  };
  let cdnMock: {
    upload: ReturnType<typeof mock.fn>;
    replace: ReturnType<typeof mock.fn>;
    delete: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    prismaMock = {
      project: {
        create: mock.fn(),
        findMany: mock.fn(),
        findUnique: mock.fn(),
        findFirst: mock.fn(),
        update: mock.fn(),
        count: mock.fn(),
        aggregate: mock.fn(),
      },
      $transaction: mock.fn(async (arg: unknown) => {
        if (typeof arg === 'function') {
          return (arg as (tx: unknown) => unknown)(prismaMock);
        }
        return Promise.all(arg as Promise<unknown>[]);
      }),
      $executeRaw: mock.fn(async () => 1),
    };

    cdnMock = {
      upload: mock.fn(),
      replace: mock.fn(),
      delete: mock.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CdnService, useValue: cdnMock },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
  });

  describe('create', () => {
    it('throws BadRequestException when cardImage file and cardImageUrl are both missing', async () => {
      await assert.rejects(
        () =>
          service.create({
            title: 'Highway Corridor',
            category: 'Highways',
          }),
        BadRequestException,
      );
      assert.equal(prismaMock.project.create.mock.callCount(), 0);
    });

    it('throws ConflictException when explicit slug already exists and cleans up upload', async () => {
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/c.webp',
        0,
      );
      prismaMock.project.findUnique.mock.mockImplementationOnce(async () => ({
        id: 'existing-id',
      }));

      await assert.rejects(
        () =>
          service.create(
            {
              title: 'Highway Corridor',
              slug: 'highway-corridor',
              category: 'Highways',
            },
            { cardImage: [makeFile('card.webp')] },
          ),
        ConflictException,
      );
      assert.equal(cdnMock.delete.mock.callCount(), 1);
      assert.equal(
        cdnMock.delete.mock.calls[0].arguments[0],
        'https://cdn.example.com/projects/cards/c.webp',
      );
    });

    it('throws ConflictException when creating published project with existing published displayOrder and cleans up upload', async () => {
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/c.webp',
        0,
      );
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => null,
        0,
      );
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => ({ id: 'other-id' }),
        0,
      );

      await assert.rejects(
        () =>
          service.create(
            {
              title: 'Highway Corridor',
              category: 'Highways',
              status: ContentStatus.PUBLISHED,
              displayOrder: 1,
            },
            { cardImage: [makeFile('card.webp')] },
          ),
        ConflictException,
      );
      assert.equal(prismaMock.$executeRaw.mock.callCount(), 1);
      assert.equal(cdnMock.delete.mock.callCount(), 1);
      assert.equal(
        cdnMock.delete.mock.calls[0].arguments[0],
        'https://cdn.example.com/projects/cards/c.webp',
      );
    });

    it('uploads card, banner, and gallery images, auto-suffixes duplicate slug, and assigns next published displayOrder', async () => {
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => ({
          id: 'existing-id',
        }),
        0,
      );
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => null,
        1,
      );
      prismaMock.project.aggregate.mock.mockImplementationOnce(
        async () => ({ _max: { displayOrder: 2 } }),
        0,
      );

      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/c.webp',
        0,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/banners/b.webp',
        1,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/gallery/g1.webp',
        2,
      );

      const savedRow = makeProjectRow({
        slug: 'highway-corridor-2',
        status: PrismaContentStatus.published,
        displayOrder: 3,
        cardImageUrl: 'https://cdn.example.com/projects/cards/c.webp',
        bannerImageUrl: 'https://cdn.example.com/projects/banners/b.webp',
        galleryImages: ['https://cdn.example.com/projects/gallery/g1.webp'],
      });
      prismaMock.project.create.mock.mockImplementationOnce(
        async () => savedRow,
      );

      const result = await service.create(
        {
          title: ' Highway Corridor ',
          category: ' Highways ',
          projectCostCrore: 245.5,
          status: ContentStatus.PUBLISHED,
        },
        {
          cardImage: [makeFile('card.webp')],
          bannerImage: [makeFile('banner.webp')],
          galleryImages: [makeFile('g1.webp')],
        },
      );

      assert.equal(cdnMock.upload.mock.callCount(), 3);
      assert.equal(cdnMock.upload.mock.calls[0].arguments[1], 'projects/cards');
      assert.equal(
        cdnMock.upload.mock.calls[1].arguments[1],
        'projects/banners',
      );
      assert.equal(
        cdnMock.upload.mock.calls[2].arguments[1],
        'projects/gallery',
      );

      const createArg = prismaMock.project.create.mock.calls[0]
        .arguments[0] as {
        data: Record<string, unknown>;
      };
      assert.equal(createArg.data.title, 'Highway Corridor');
      assert.equal(createArg.data.slug, 'highway-corridor-2');
      assert.equal(createArg.data.category, 'Highways');
      assert.equal(createArg.data.displayOrder, 3);
      assert.equal(createArg.data.status, PrismaContentStatus.published);
      assert.equal(result.projectCostCrore, 245.5);
    });

    it('allows draft projects to use any displayOrder without conflict check', async () => {
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => null,
        0,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/c.webp',
        0,
      );
      prismaMock.project.create.mock.mockImplementationOnce(async () =>
        makeProjectRow({ displayOrder: 1, status: PrismaContentStatus.draft }),
      );

      const res = await service.create(
        { title: 'Draft Project', category: 'Highways', displayOrder: 1 },
        { cardImage: [makeFile('card.webp')] },
      );

      assert.equal(prismaMock.project.findFirst.mock.callCount(), 0);
      assert.equal(prismaMock.project.aggregate.mock.callCount(), 0);
      assert.equal(res.displayOrder, 1);
    });

    it('cleans up newly uploaded CDN files if prisma.project.create fails', async () => {
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => null,
        0,
      );
      prismaMock.project.aggregate.mock.mockImplementationOnce(
        async () => ({ _max: { displayOrder: null } }),
        0,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/c.webp',
        0,
      );
      prismaMock.project.create.mock.mockImplementationOnce(async () => {
        throw new Error('DB write failed');
      });
      cdnMock.delete.mock.mockImplementationOnce(async () => undefined, 0);

      await assert.rejects(
        () =>
          service.create(
            { title: 'Highway Corridor', category: 'Highways' },
            { cardImage: [makeFile('card.webp')] },
          ),
        /DB write failed/,
      );

      assert.equal(cdnMock.delete.mock.callCount(), 1);
      assert.equal(
        cdnMock.delete.mock.calls[0].arguments[0],
        'https://cdn.example.com/projects/cards/c.webp',
      );
    });
  });

  describe('findAll & findAllPublished', () => {
    it('excludes soft-deleted rows by default and applies filters and search', async () => {
      const row = makeProjectRow();
      prismaMock.$transaction.mock.mockImplementationOnce(async () => [
        [row],
        1,
      ]);

      const res = await service.findAll({
        page: 2,
        limit: 10,
        category: 'Highways',
        status: ContentStatus.DRAFT,
        search: 'Corridor',
      });

      assert.deepEqual(prismaMock.project.findMany.mock.calls[0].arguments[0], {
        where: {
          status: PrismaContentStatus.draft,
          deletedAt: null,
          category: 'Highways',
          OR: [
            { title: { contains: 'Corridor', mode: 'insensitive' } },
            { slug: { contains: 'Corridor', mode: 'insensitive' } },
            { category: { contains: 'Corridor', mode: 'insensitive' } },
            { clientName: { contains: 'Corridor', mode: 'insensitive' } },
            { location: { contains: 'Corridor', mode: 'insensitive' } },
          ],
        },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: 10,
        take: 10,
      });
      assert.deepEqual(res.meta, {
        total: 1,
        page: 2,
        limit: 10,
        totalPages: 1,
      });
      assert.equal(res.data.length, 1);
    });

    it('lists only soft-deleted rows newest first when onlyDeleted=true', async () => {
      prismaMock.$transaction.mock.mockImplementationOnce(async () => [[], 0]);

      await service.findAll({ onlyDeleted: true });

      const arg = prismaMock.project.findMany.mock.calls[0].arguments[0] as {
        where: Record<string, unknown>;
        orderBy: unknown;
      };
      assert.deepEqual(arg.where, { deletedAt: { not: null } });
      assert.deepEqual(arg.orderBy, [
        { deletedAt: 'desc' },
        { createdAt: 'desc' },
      ]);
    });

    it('includes soft-deleted rows when includeDeleted=true', async () => {
      prismaMock.$transaction.mock.mockImplementationOnce(async () => [[], 0]);

      await service.findAll({ includeDeleted: true });

      const arg = prismaMock.project.findMany.mock.calls[0].arguments[0] as {
        where: Record<string, unknown>;
      };
      assert.deepEqual(arg.where, {});
    });

    it('forces published status and deletedAt=null in findAllPublished', async () => {
      prismaMock.$transaction.mock.mockImplementationOnce(async () => [[], 0]);

      await service.findAllPublished({ status: ContentStatus.DRAFT });

      const arg = prismaMock.project.findMany.mock.calls[0].arguments[0] as {
        where: Record<string, unknown>;
      };
      assert.deepEqual(arg.where, {
        status: PrismaContentStatus.published,
        deletedAt: null,
      });
    });
  });

  describe('findOne & findPublishedBySlug', () => {
    it('throws NotFoundException when findOne misses', async () => {
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => null,
      );

      await assert.rejects(
        () => service.findOne('missing-id'),
        NotFoundException,
      );
    });

    it('returns published project by slug', async () => {
      const row = makeProjectRow({ status: PrismaContentStatus.published });
      prismaMock.project.findFirst.mock.mockImplementationOnce(async () => row);

      const res = await service.findPublishedBySlug('highway-corridor');

      assert.deepEqual(
        prismaMock.project.findFirst.mock.calls[0].arguments[0],
        {
          where: {
            slug: 'highway-corridor',
            status: PrismaContentStatus.published,
            deletedAt: null,
          },
        },
      );
      assert.equal(res.slug, 'highway-corridor');
    });

    it('throws NotFoundException when published slug is not found', async () => {
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => null,
      );

      await assert.rejects(
        () => service.findPublishedBySlug('missing-slug'),
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('throws NotFoundException if project is missing or soft-deleted', async () => {
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => null,
      );

      await assert.rejects(
        () => service.update('missing-id', { title: 'Updated' }),
        NotFoundException,
      );
    });

    it('throws ConflictException on update when published project displayOrder collides and cleans up new upload', async () => {
      const existing = makeProjectRow({
        status: PrismaContentStatus.published,
        displayOrder: 2,
      });
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => existing,
        0,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/new-card.webp',
        0,
      );
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => ({ id: 'other-project-id' }),
        1,
      );

      await assert.rejects(
        () =>
          service.update(
            existing.id,
            { displayOrder: 1 },
            { cardImage: [makeFile('new-card.webp')] },
          ),
        ConflictException,
      );
      assert.equal(prismaMock.$executeRaw.mock.callCount(), 1);
      assert.deepEqual(
        cdnMock.delete.mock.calls.map((c) => c.arguments[0]),
        ['https://cdn.example.com/projects/cards/new-card.webp'],
      );
    });

    it('throws ConflictException when publishing a draft whose displayOrder is already used by a published project', async () => {
      const existing = makeProjectRow({
        status: PrismaContentStatus.draft,
        displayOrder: 1,
      });
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => existing,
        0,
      );
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => ({ id: 'other-published-id' }),
        1,
      );

      await assert.rejects(
        () => service.update(existing.id, { status: ContentStatus.PUBLISHED }),
        ConflictException,
      );
    });

    it('uploads new images, updates DB first, and deletes old CDN images afterwards', async () => {
      const existing = makeProjectRow({
        galleryImages: [
          'https://cdn.example.com/projects/gallery/keep.webp',
          'https://cdn.example.com/projects/gallery/remove.webp',
        ],
      });
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => existing,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/new-card.webp',
        0,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/banners/new-banner.webp',
        1,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/gallery/added.webp',
        2,
      );
      cdnMock.delete.mock.mockImplementation(async () => undefined);

      const updatedRow = makeProjectRow({
        title: 'Updated Corridor',
        cardImageUrl: 'https://cdn.example.com/projects/cards/new-card.webp',
        bannerImageUrl:
          'https://cdn.example.com/projects/banners/new-banner.webp',
        galleryImages: [
          'https://cdn.example.com/projects/gallery/keep.webp',
          'https://cdn.example.com/projects/gallery/added.webp',
        ],
      });
      prismaMock.project.update.mock.mockImplementationOnce(async () => {
        // Old bucket images must not be deleted before DB update runs
        assert.equal(cdnMock.delete.mock.callCount(), 0);
        return updatedRow;
      });

      const res = await service.update(
        existing.id,
        {
          title: 'Updated Corridor',
          galleryImages: ['https://cdn.example.com/projects/gallery/keep.webp'],
        },
        {
          cardImage: [makeFile('new-card.webp')],
          bannerImage: [makeFile('new-banner.webp')],
          galleryImages: [makeFile('added.webp')],
        },
      );

      assert.equal(cdnMock.replace.mock.callCount(), 0);
      assert.equal(cdnMock.upload.mock.callCount(), 3);
      assert.deepEqual(
        cdnMock.delete.mock.calls.map((c) => c.arguments[0]),
        [
          'https://cdn.example.com/projects/cards/card.webp',
          'https://cdn.example.com/projects/banners/banner.webp',
          'https://cdn.example.com/projects/gallery/remove.webp',
        ],
      );
      assert.deepEqual(res.galleryImages, [
        'https://cdn.example.com/projects/gallery/keep.webp',
        'https://cdn.example.com/projects/gallery/added.webp',
      ]);
    });

    it('cleans up newly uploaded files and preserves old CDN files if DB update fails', async () => {
      const existing = makeProjectRow();
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => existing,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/projects/cards/new-card.webp',
        0,
      );
      prismaMock.project.update.mock.mockImplementationOnce(async () => {
        throw new Error('DB update failed');
      });
      cdnMock.delete.mock.mockImplementation(async () => undefined);

      await assert.rejects(
        () =>
          service.update(
            existing.id,
            { title: 'Updated Corridor' },
            { cardImage: [makeFile('new-card.webp')] },
          ),
        /DB update failed/,
      );

      assert.deepEqual(
        cdnMock.delete.mock.calls.map((c) => c.arguments[0]),
        ['https://cdn.example.com/projects/cards/new-card.webp'],
      );
    });
  });

  describe('remove & restore', () => {
    it('soft-deletes an active project by setting deletedAt', async () => {
      const existing = makeProjectRow();
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => existing,
      );
      prismaMock.project.update.mock.mockImplementationOnce(
        async () => existing,
      );

      await service.remove(existing.id);

      const updateArg = prismaMock.project.update.mock.calls[0]
        .arguments[0] as {
        where: { id: string };
        data: { deletedAt: unknown };
      };
      assert.equal(updateArg.where.id, existing.id);
      assert.ok(updateArg.data.deletedAt instanceof Date);
    });

    it('throws NotFoundException on remove when project is missing', async () => {
      prismaMock.project.findFirst.mock.mockImplementationOnce(
        async () => null,
      );

      await assert.rejects(
        () => service.remove('missing-id'),
        NotFoundException,
      );
    });

    it('restores a soft-deleted draft project without displayOrder check', async () => {
      const deletedRow = makeProjectRow({
        status: PrismaContentStatus.draft,
        deletedAt: new Date(),
      });
      const restoredRow = makeProjectRow({
        status: PrismaContentStatus.draft,
        deletedAt: null,
      });
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => deletedRow,
      );
      prismaMock.project.update.mock.mockImplementationOnce(
        async () => restoredRow,
      );

      const res = await service.restore(deletedRow.id);

      assert.equal(prismaMock.project.findFirst.mock.callCount(), 0);
      assert.deepEqual(prismaMock.project.update.mock.calls[0].arguments[0], {
        where: { id: deletedRow.id },
        data: { deletedAt: null },
      });
      assert.equal(res.deletedAt, null);
    });

    it('throws ConflictException on restore when another published project already uses its displayOrder', async () => {
      const deletedRow = makeProjectRow({
        status: PrismaContentStatus.published,
        displayOrder: 1,
        deletedAt: new Date(),
      });
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => deletedRow,
      );
      prismaMock.project.findFirst.mock.mockImplementationOnce(async () => ({
        id: 'active-project-id',
      }));

      await assert.rejects(
        () => service.restore(deletedRow.id),
        ConflictException,
      );
      assert.equal(prismaMock.project.update.mock.callCount(), 0);
    });

    it('throws NotFoundException on restore when project does not exist', async () => {
      prismaMock.project.findUnique.mock.mockImplementationOnce(
        async () => null,
      );

      await assert.rejects(
        () => service.restore('missing-id'),
        NotFoundException,
      );
    });

    it('throws BadRequestException on restore when project is not deleted', async () => {
      prismaMock.project.findUnique.mock.mockImplementationOnce(async () =>
        makeProjectRow({ deletedAt: null }),
      );

      await assert.rejects(
        () => service.restore('11111111-1111-4111-8111-111111111111'),
        BadRequestException,
      );
    });
  });
});
