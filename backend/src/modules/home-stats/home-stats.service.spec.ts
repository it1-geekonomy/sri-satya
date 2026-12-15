import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { PrismaService } from '../../prisma/prisma.service';
import { HomeStatsService } from './home-stats.service';

describe('HomeStatsService', () => {
  let service: HomeStatsService;
  let prismaMock: {
    $transaction: ReturnType<typeof mock.fn>;
    homeStat: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      findUnique: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
    };
  };

  const baseStat = {
    id: '11111111-1111-4111-8111-111111111111',
    statValue: '150+',
    label: 'Community Programs',
    displayOrder: 1,
    status: PrismaContentStatus.draft,
    createdAt: new Date('2026-12-04T10:00:00.000Z'),
    updatedAt: new Date('2026-12-04T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    prismaMock = {
      $transaction: mock.fn(async (ops: Promise<unknown>[]) =>
        Promise.all(ops),
      ),
      homeStat: {
        create: mock.fn(),
        findMany: mock.fn(),
        count: mock.fn(),
        findFirst: mock.fn(),
        findUnique: mock.fn(),
        update: mock.fn(),
      },
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        HomeStatsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = moduleRef.get(HomeStatsService);
  });

  describe('create', () => {
    it('creates a stat with default displayOrder and draft status', async () => {
      prismaMock.homeStat.create.mock.mockImplementation(async () => baseStat);

      const result = await service.create({
        statValue: '150+',
        label: 'Community Programs',
      });

      assert.deepEqual(result, baseStat);
      assert.equal(prismaMock.homeStat.create.mock.callCount(), 1);
      assert.deepEqual(prismaMock.homeStat.create.mock.calls[0].arguments[0], {
        data: {
          statValue: '150+',
          label: 'Community Programs',
          displayOrder: 1,
          status: PrismaContentStatus.draft,
        },
      });
    });

    it('respects explicit displayOrder and status', async () => {
      const publishedStat = {
        ...baseStat,
        displayOrder: 3,
        status: PrismaContentStatus.published,
      };
      prismaMock.homeStat.create.mock.mockImplementation(
        async () => publishedStat,
      );

      const result = await service.create({
        statValue: '150+',
        label: 'Community Programs',
        displayOrder: 3,
        status: ContentStatus.PUBLISHED,
      });

      assert.deepEqual(result, publishedStat);
      assert.deepEqual(prismaMock.homeStat.create.mock.calls[0].arguments[0], {
        data: {
          statValue: '150+',
          label: 'Community Programs',
          displayOrder: 3,
          status: PrismaContentStatus.published,
        },
      });
    });
  });

  describe('findAll', () => {
    it('excludes soft-deleted items by default and returns paginated result', async () => {
      prismaMock.homeStat.findMany.mock.mockImplementation(async () => [
        baseStat,
      ]);
      prismaMock.homeStat.count.mock.mockImplementation(async () => 25);

      const result = await service.findAll({ page: 2, limit: 10 });

      assert.deepEqual(result, {
        data: [baseStat],
        meta: {
          total: 25,
          page: 2,
          limit: 10,
          totalPages: 3,
        },
      });
      assert.deepEqual(
        prismaMock.homeStat.findMany.mock.calls[0].arguments[0],
        {
          where: { deletedAt: null },
          orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
          skip: 10,
          take: 10,
        },
      );
    });

    it('includes soft-deleted items when includeDeleted is true', async () => {
      prismaMock.homeStat.findMany.mock.mockImplementation(async () => []);
      prismaMock.homeStat.count.mock.mockImplementation(async () => 0);

      await service.findAll({ includeDeleted: true });

      assert.deepEqual(
        prismaMock.homeStat.findMany.mock.calls[0].arguments[0],
        {
          where: {},
          orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
          skip: 0,
          take: 20,
        },
      );
    });

    it('lists only soft-deleted items newest first when onlyDeleted is true', async () => {
      prismaMock.homeStat.findMany.mock.mockImplementation(async () => []);
      prismaMock.homeStat.count.mock.mockImplementation(async () => 0);

      await service.findAll({ onlyDeleted: true, includeDeleted: true });

      assert.deepEqual(
        prismaMock.homeStat.findMany.mock.calls[0].arguments[0],
        {
          where: { deletedAt: { not: null } },
          orderBy: [{ deletedAt: 'desc' }],
          skip: 0,
          take: 20,
        },
      );
    });

    it('applies status filter and trimmed case-insensitive search', async () => {
      prismaMock.homeStat.findMany.mock.mockImplementation(async () => []);
      prismaMock.homeStat.count.mock.mockImplementation(async () => 0);

      await service.findAll({
        status: ContentStatus.PUBLISHED,
        search: '  programs  ',
      });

      assert.deepEqual(
        prismaMock.homeStat.findMany.mock.calls[0].arguments[0],
        {
          where: {
            deletedAt: null,
            status: PrismaContentStatus.published,
            OR: [
              { label: { contains: 'programs', mode: 'insensitive' } },
              { statValue: { contains: 'programs', mode: 'insensitive' } },
            ],
          },
          orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
          skip: 0,
          take: 20,
        },
      );
    });
  });

  describe('findDeleted', () => {
    it('forces onlyDeleted: true when listing trash', async () => {
      prismaMock.homeStat.findMany.mock.mockImplementation(async () => []);
      prismaMock.homeStat.count.mock.mockImplementation(async () => 0);

      await service.findDeleted({ page: 1, limit: 5, search: 'impact' });

      assert.deepEqual(
        prismaMock.homeStat.findMany.mock.calls[0].arguments[0],
        {
          where: {
            deletedAt: { not: null },
            OR: [
              { label: { contains: 'impact', mode: 'insensitive' } },
              { statValue: { contains: 'impact', mode: 'insensitive' } },
            ],
          },
          orderBy: [{ deletedAt: 'desc' }],
          skip: 0,
          take: 5,
        },
      );
    });
  });

  describe('findPublic', () => {
    it('returns non-deleted published stats sorted by displayOrder asc', async () => {
      prismaMock.homeStat.findMany.mock.mockImplementation(async () => [
        baseStat,
      ]);

      const result = await service.findPublic();

      assert.deepEqual(result, [baseStat]);
      assert.deepEqual(
        prismaMock.homeStat.findMany.mock.calls[0].arguments[0],
        {
          where: {
            deletedAt: null,
            status: PrismaContentStatus.published,
          },
          orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
        },
      );
    });
  });

  describe('findOne', () => {
    it('returns active stat by id', async () => {
      prismaMock.homeStat.findFirst.mock.mockImplementation(
        async () => baseStat,
      );

      const result = await service.findOne(baseStat.id);

      assert.deepEqual(result, baseStat);
      assert.deepEqual(
        prismaMock.homeStat.findFirst.mock.calls[0].arguments[0],
        {
          where: { id: baseStat.id, deletedAt: null },
        },
      );
    });

    it('throws NotFoundException when stat is missing or soft-deleted', async () => {
      prismaMock.homeStat.findFirst.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.findOne(baseStat.id),
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('updates provided fields for an active stat', async () => {
      const updated = { ...baseStat, statValue: '200+', displayOrder: 2 };
      prismaMock.homeStat.findFirst.mock.mockImplementation(
        async () => baseStat,
      );
      prismaMock.homeStat.update.mock.mockImplementation(async () => updated);

      const result = await service.update(baseStat.id, {
        statValue: '200+',
        displayOrder: 2,
      });

      assert.deepEqual(result, updated);
      assert.deepEqual(prismaMock.homeStat.update.mock.calls[0].arguments[0], {
        where: { id: baseStat.id },
        data: {
          statValue: '200+',
          displayOrder: 2,
        },
      });
    });

    it('throws NotFoundException when updating a missing or soft-deleted stat', async () => {
      prismaMock.homeStat.findFirst.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.update(baseStat.id, { label: 'Updated' }),
        NotFoundException,
      );
      assert.equal(prismaMock.homeStat.update.mock.callCount(), 0);
    });
  });

  describe('remove', () => {
    it('soft-deletes an active stat by setting deletedAt', async () => {
      prismaMock.homeStat.findFirst.mock.mockImplementation(
        async () => baseStat,
      );
      prismaMock.homeStat.update.mock.mockImplementation(async () => ({
        ...baseStat,
        deletedAt: new Date(),
      }));

      await service.remove(baseStat.id);

      assert.equal(prismaMock.homeStat.update.mock.callCount(), 1);
      const updateArg = prismaMock.homeStat.update.mock.calls[0]
        .arguments[0] as { where: { id: string }; data: { deletedAt: Date } };
      assert.equal(updateArg.where.id, baseStat.id);
      assert.ok(updateArg.data.deletedAt instanceof Date);
    });

    it('throws NotFoundException when soft-deleting an already deleted stat', async () => {
      prismaMock.homeStat.findFirst.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.remove(baseStat.id),
        NotFoundException,
      );
      assert.equal(prismaMock.homeStat.update.mock.callCount(), 0);
    });
  });

  describe('restore', () => {
    it('clears deletedAt for a soft-deleted stat', async () => {
      const deletedStat = { ...baseStat, deletedAt: new Date() };
      prismaMock.homeStat.findUnique.mock.mockImplementation(
        async () => deletedStat,
      );
      prismaMock.homeStat.update.mock.mockImplementation(async () => baseStat);

      const result = await service.restore(baseStat.id);

      assert.deepEqual(result, baseStat);
      assert.deepEqual(prismaMock.homeStat.update.mock.calls[0].arguments[0], {
        where: { id: baseStat.id },
        data: { deletedAt: null },
      });
    });

    it('throws NotFoundException when stat does not exist', async () => {
      prismaMock.homeStat.findUnique.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.restore(baseStat.id),
        NotFoundException,
      );
    });

    it('throws BadRequestException when stat is not deleted', async () => {
      prismaMock.homeStat.findUnique.mock.mockImplementation(
        async () => baseStat,
      );

      await assert.rejects(
        () => service.restore(baseStat.id),
        BadRequestException,
      );
      assert.equal(prismaMock.homeStat.update.mock.callCount(), 0);
    });
  });
});
