import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { LeadsContactService } from './leads-contact.service';

describe('LeadsContactService', () => {
  let service: LeadsContactService;
  let prisma: {
    $transaction: ReturnType<typeof mock.fn>;
    leadsContact: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
    };
  };

  const lead = {
    id: '11111111-1111-4111-8111-111111111111',
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+14155552671',
    message: 'Please contact me about your services.',
      status: PrismaContentStatus.draft,
    createdAt: new Date('2026-12-05T10:00:00.000Z'),
    updatedAt: new Date('2026-12-05T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    prisma = {
      $transaction: mock.fn(async (operations: Promise<unknown>[]) =>
        Promise.all(operations),
      ),
      leadsContact: {
        create: mock.fn(),
        findMany: mock.fn(async () => []),
        count: mock.fn(async () => 0),
        findFirst: mock.fn(),
        update: mock.fn(),
      },
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        LeadsContactService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(LeadsContactService);
  });

  it('creates a lead and normalizes the email address', async () => {
    prisma.leadsContact.create.mock.mockImplementation(async () => lead);

    const result = await service.create({
      fullName: lead.fullName,
      email: 'JOHN@EXAMPLE.COM',
      phone: lead.phone,
      message: lead.message,
    });

    assert.deepEqual(result, lead);
    assert.deepEqual(prisma.leadsContact.create.mock.calls[0].arguments[0], {
      data: {
        fullName: lead.fullName,
        email: lead.email,
        phone: lead.phone,
        message: lead.message,
      },
    });
  });

  it('filters and paginates active leads with trimmed search', async () => {
    prisma.leadsContact.findMany.mock.mockImplementation(async () => [lead]);
    prisma.leadsContact.count.mock.mockImplementation(async () => 21);

    const result = await service.findAll({
      page: 2,
      limit: 10,
      search: '  John  ',
    });

    assert.deepEqual(result, {
      data: [lead],
      meta: { total: 21, page: 2, limit: 10, totalPages: 3 },
    });
    assert.deepEqual(prisma.leadsContact.findMany.mock.calls[0].arguments[0], {
      where: {
        deletedAt: null,
        OR: [
          { fullName: { contains: 'John', mode: 'insensitive' } },
          { email: { contains: 'John', mode: 'insensitive' } },
          { phone: { contains: 'John', mode: 'insensitive' } },
          { message: { contains: 'John', mode: 'insensitive' } },
        ],
      },
      orderBy: [{ createdAt: 'desc' }],
      skip: 10,
      take: 10,
    });
  });

  it('returns a lead only when it is active', async () => {
    prisma.leadsContact.findFirst.mock.mockImplementation(async () => lead);

    assert.deepEqual(await service.findOne(lead.id), lead);
    assert.deepEqual(prisma.leadsContact.findFirst.mock.calls[0].arguments[0], {
      where: { id: lead.id, deletedAt: null },
    });
  });

  it('throws NotFoundException when an active lead is missing', async () => {
    prisma.leadsContact.findFirst.mock.mockImplementation(async () => null);

    await assert.rejects(() => service.findOne(lead.id), NotFoundException);
  });

  it('updates only supplied fields for an active lead', async () => {
    const updated = { ...lead, fullName: 'Jane Doe' };
    prisma.leadsContact.findFirst.mock.mockImplementation(async () => lead);
    prisma.leadsContact.update.mock.mockImplementation(async () => updated);

    const result = await service.update(lead.id, { fullName: 'Jane Doe' });

    assert.deepEqual(result, updated);
    assert.deepEqual(prisma.leadsContact.update.mock.calls[0].arguments[0], {
      where: { id: lead.id },
      data: { fullName: 'Jane Doe' },
    });
  });

  it('soft-deletes an active lead', async () => {
    prisma.leadsContact.findFirst.mock.mockImplementation(async () => lead);
    prisma.leadsContact.update.mock.mockImplementation(async () => ({
      ...lead,
      deletedAt: new Date(),
    }));

    await service.remove(lead.id);

    const update = prisma.leadsContact.update.mock.calls[0].arguments[0] as {
      where: { id: string };
      data: { deletedAt: Date };
    };
    assert.equal(update.where.id, lead.id);
    assert.ok(update.data.deletedAt instanceof Date);
  });

  it('restores a deleted lead by clearing deletedAt', async () => {
    prisma.leadsContact.findFirst.mock.mockImplementation(async () => ({
      ...lead,
      deletedAt: new Date(),
    }));
    prisma.leadsContact.update.mock.mockImplementation(async () => lead);

    assert.deepEqual(await service.restore(lead.id), lead);
    assert.deepEqual(prisma.leadsContact.update.mock.calls[0].arguments[0], {
      where: { id: lead.id },
      data: { deletedAt: null },
    });
  });

  it('throws NotFoundException when restoring a lead that is not deleted', async () => {
    prisma.leadsContact.findFirst.mock.mockImplementation(async () => null);

    await assert.rejects(() => service.restore(lead.id), NotFoundException);
    assert.equal(prisma.leadsContact.update.mock.callCount(), 0);
  });
});
