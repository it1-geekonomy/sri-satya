import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ClientQueryDto } from './dto/client-query.dto';
import { ClientsService } from './clients.service';

const makeFile = (): CdnFile => ({
  originalname: 'logo.webp',
  mimetype: 'image/webp',
  buffer: Buffer.from('image'),
  size: 5,
});

const makeClient = (overrides: Record<string, unknown> = {}) => ({
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Acme Corp',
  logoUrl: 'https://cdn.example.com/clients/logo.webp',
  displayOrder: 1,
  status: PrismaContentStatus.draft,
  createdAt: new Date('2026-12-04T10:00:00.000Z'),
  updatedAt: new Date('2026-12-04T10:00:00.000Z'),
  deletedAt: null,
  ...overrides,
});

describe('ClientsService', () => {
  let service: ClientsService;
  let prismaMock: {
    client: {
      aggregate: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      create: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      findUnique: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
      updateMany: ReturnType<typeof mock.fn>;
    };
    $transaction: ReturnType<typeof mock.fn>;
  };
  let cdnMock: {
    upload: ReturnType<typeof mock.fn>;
    delete: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    prismaMock = {
      client: {
        aggregate: mock.fn(async () => ({ _max: { displayOrder: 0 } })),
        count: mock.fn(async () => 0),
        create: mock.fn(async ({ data }: { data: unknown }) =>
          makeClient(data as Record<string, unknown>),
        ),
        findFirst: mock.fn(),
        findMany: mock.fn(async () => []),
        findUnique: mock.fn(),
        update: mock.fn(async ({ data }: { data: unknown }) =>
          makeClient(data as Record<string, unknown>),
        ),
        updateMany: mock.fn(async () => ({ count: 0 })),
      },
      $transaction: mock.fn(async (arg: unknown) => {
        if (typeof arg === 'function') {
          return (arg as (tx: unknown) => unknown)(prismaMock);
        }
        return Promise.all(arg as Promise<unknown>[]);
      }),
    };
    cdnMock = {
      upload: mock.fn(async () => 'https://cdn.example.com/clients/logo.webp'),
      delete: mock.fn(async () => undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CdnService, useValue: cdnMock },
      ],
    }).compile();

    service = module.get<ClientsService>(ClientsService);
  });

  describe('create', () => {
    it('requires a logo file', async () => {
      await assert.rejects(
        () =>
          service.create({
            name: 'Acme Corp',
            displayOrder: 1,
            status: ContentStatus.DRAFT,
          }),
        BadRequestException,
      );
      assert.equal(prismaMock.client.create.mock.callCount(), 0);
    });

    it('uploads the logo and creates the client with supplied order and status', async () => {
      const result = await service.create(
        { name: ' Acme Corp ', displayOrder: 1, status: ContentStatus.DRAFT },
        { logo: makeFile() },
      );

      assert.equal(cdnMock.upload.mock.callCount(), 1);
      assert.deepEqual(prismaMock.client.create.mock.calls[0].arguments[0], {
        data: {
          name: 'Acme Corp',
          logoUrl: 'https://cdn.example.com/clients/logo.webp',
          displayOrder: 1,
          status: ContentStatus.DRAFT,
        },
      });
      assert.equal(result.name, 'Acme Corp');
    });

    it('rejects an explicitly requested display order that is already used', async () => {
      prismaMock.client.findFirst.mock.mockImplementationOnce(async () => ({
        id: 'another-client',
      }));

      await assert.rejects(
        () =>
          service.create(
            {
              name: 'Acme Corp',
              displayOrder: 2,
              status: ContentStatus.PUBLISHED,
            },
            { logo: makeFile() },
          ),
        BadRequestException,
      );
      assert.equal(prismaMock.client.create.mock.callCount(), 0);
      assert.equal(cdnMock.upload.mock.callCount(), 0);
      assert.equal(cdnMock.delete.mock.callCount(), 0);
    });

    it('deletes the uploaded logo if the database transaction fails', async () => {
      prismaMock.client.create.mock.mockImplementationOnce(async () => {
        throw new Error('database failed');
      });

      await assert.rejects(
        () =>
          service.create(
            { name: 'Acme Corp', displayOrder: 1, status: ContentStatus.DRAFT },
            { logo: makeFile() },
          ),
        /database failed/,
      );
      assert.equal(cdnMock.delete.mock.callCount(), 1);
    });
  });

  describe('findAll', () => {
    it('filters by search and status and returns paginated results', async () => {
      const client = makeClient();
      prismaMock.client.findMany.mock.mockImplementationOnce(async () => [
        client,
      ]);
      prismaMock.client.count.mock.mockImplementationOnce(async () => 1);

      const result = await service.findAll({
        page: 2,
        limit: 5,
        search: ' Acme ',
        status: ContentStatus.PUBLISHED,
      } as ClientQueryDto);

      assert.deepEqual(prismaMock.client.findMany.mock.calls[0].arguments[0], {
        where: {
          deletedAt: null,
          status: ContentStatus.PUBLISHED,
          name: { contains: 'Acme', mode: 'insensitive' },
        },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: 5,
        take: 5,
      });
      assert.equal((result.data as unknown[])[0], client);
      assert.deepEqual(result.meta, {
        total: 1,
        page: 2,
        limit: 5,
        totalPages: 1,
      });
    });

    it('only returns deleted clients when onlyDeleted is set', async () => {
      await service.findAll({ onlyDeleted: true } as ClientQueryDto);
      const findManyArgs = prismaMock.client.findMany.mock.calls[0]
        .arguments[0] as { where: Record<string, unknown> };
      assert.deepEqual(findManyArgs.where, { deletedAt: { not: null } });
    });
  });

  it('finds a non-deleted client by id', async () => {
    const client = makeClient();
    prismaMock.client.findFirst.mock.mockImplementationOnce(async () => client);

    assert.equal(await service.findOne(client.id), client);
    assert.deepEqual(prismaMock.client.findFirst.mock.calls[0].arguments[0], {
      where: { id: client.id, deletedAt: null },
    });
  });

  it('throws NotFoundException when an active client does not exist', async () => {
    prismaMock.client.findFirst.mock.mockImplementationOnce(async () => null);
    await assert.rejects(() => service.findOne('missing'), NotFoundException);
  });

  describe('update', () => {
    it('updates client fields without requiring a replacement logo', async () => {
      const existing = makeClient();
      prismaMock.client.findFirst.mock.mockImplementationOnce(
        async () => existing,
      );

      await service.update(existing.id, { name: ' New Name ' });
      assert.deepEqual(prismaMock.client.update.mock.calls[0].arguments[0], {
        where: { id: existing.id },
        data: { name: 'New Name', logoUrl: existing.logoUrl },
      });
      assert.equal(cdnMock.upload.mock.callCount(), 0);
    });

    it('replaces the logo after updating and then deletes the old file', async () => {
      const existing = makeClient();
      prismaMock.client.findFirst.mock.mockImplementationOnce(
        async () => existing,
      );
      cdnMock.upload.mock.mockImplementationOnce(
        async () => 'https://cdn.example.com/clients/new.webp',
      );

      await service.update(existing.id, {}, { logo: makeFile() });
      assert.equal(cdnMock.upload.mock.callCount(), 1);
      assert.deepEqual(cdnMock.delete.mock.calls[0].arguments, [
        existing.logoUrl,
      ]);
    });
  });

  it('soft-deletes a client and closes the active display-order gap', async () => {
    const existing = makeClient({ displayOrder: 2 });
    prismaMock.client.findFirst.mock.mockImplementationOnce(
      async () => existing,
    );

    await service.remove(existing.id);
    const deletion = prismaMock.client.update.mock.calls[0].arguments[0] as {
      where: { id: string };
      data: { deletedAt: Date };
    };
    assert.deepEqual(deletion.where, { id: existing.id });
    assert.ok(deletion.data.deletedAt instanceof Date);
    assert.deepEqual(prismaMock.client.updateMany.mock.calls[0].arguments[0], {
      where: { deletedAt: null, displayOrder: { gt: 2 } },
      data: { displayOrder: { decrement: 1 } },
    });
  });

  it('restores a deleted client at its previous display order', async () => {
    const deleted = makeClient({ deletedAt: new Date() });
    prismaMock.client.findUnique.mock.mockImplementationOnce(
      async () => deleted,
    );
    await service.restore(deleted.id);
    assert.deepEqual(prismaMock.client.update.mock.calls[0].arguments[0], {
      where: { id: deleted.id },
      data: { deletedAt: null },
    });
  });

  it('rejects restoring a published client when its display order is occupied', async () => {
    const deleted = makeClient({
      status: PrismaContentStatus.published,
      deletedAt: new Date(),
    });
    prismaMock.client.findUnique.mock.mockImplementationOnce(
      async () => deleted,
    );
    prismaMock.client.findFirst.mock.mockImplementationOnce(async () => ({
      id: 'another-published-client',
    }));

    await assert.rejects(
      () => service.restore(deleted.id),
      BadRequestException,
    );
    assert.equal(prismaMock.client.update.mock.callCount(), 0);
  });
});
