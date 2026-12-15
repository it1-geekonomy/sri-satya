import { HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { LeadsContactController } from './leads-contact.controller';
import { LeadsContactService } from './leads-contact.service';

const sampleLead = {
  id: '11111111-1111-4111-8111-111111111111',
  fullName: 'John Doe',
  email: 'john@example.com',
  phone: '+14155552671',
  message: 'Please contact me about your services.',
  status: 'draft',
  createdAt: new Date('2026-12-05T10:00:00.000Z'),
  updatedAt: new Date('2026-12-05T10:00:00.000Z'),
  deletedAt: null,
};

describe('LeadsContactController', () => {
  let controller: LeadsContactController;
  const reflector = new Reflector();
  let service: {
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findDeleted: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    service = {
      create: mock.fn(),
      findAll: mock.fn(),
      findDeleted: mock.fn(),
      findOne: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
      restore: mock.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LeadsContactController],
      providers: [{ provide: LeadsContactService, useValue: service }],
    }).compile();
    controller = module.get<LeadsContactController>(LeadsContactController);
  });

  it('allows public lead submissions and restricts management routes to admins', () => {
    assert.equal(reflector.get(IS_PUBLIC_KEY, controller.create), true);
    for (const handler of [
      controller.findAll,
      controller.findDeleted,
      controller.findOne,
      controller.update,
      controller.remove,
      controller.restore,
    ]) {
      assert.deepEqual(reflector.get(ROLES_KEY, handler), [UserRole.ADMIN]);
    }
  });

  it('creates a lead and returns 201', async () => {
    const dto = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+14155552671',
      message: 'Please contact me about your services.',
    };
    service.create.mock.mockImplementationOnce(async () => sampleLead);

    const response = await controller.create(dto);

    assert.deepEqual(service.create.mock.calls[0].arguments[0], dto);
    assert.deepEqual(response, {
      statusCode: HttpStatus.CREATED,
      data: sampleLead,
    });
  });

  it('lists leads using the supplied filters', async () => {
    const query = { page: 2, limit: 10, search: 'John' };
    const result = {
      data: [sampleLead],
      meta: { total: 1, page: 2, limit: 10, totalPages: 1 },
    };
    service.findAll.mock.mockImplementationOnce(async () => result);

    const response = await controller.findAll(query);

    assert.deepEqual(service.findAll.mock.calls[0].arguments[0], query);
    assert.deepEqual(response, { statusCode: HttpStatus.OK, ...result });
  });

  it('lists deleted leads through the trash service method', async () => {
    const query = { page: 1, limit: 20 };
    const result = { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } };
    service.findDeleted.mock.mockImplementationOnce(async () => result);

    const response = await controller.findDeleted(query);

    assert.deepEqual(service.findDeleted.mock.calls[0].arguments[0], query);
    assert.deepEqual(response, { statusCode: HttpStatus.OK, ...result });
  });

  it('updates a lead and returns the updated record', async () => {
    const dto = { fullName: 'Jane Doe' };
    const updated = { ...sampleLead, fullName: 'Jane Doe' };
    service.update.mock.mockImplementationOnce(async () => updated);

    const response = await controller.update(sampleLead.id, dto);

    assert.deepEqual(service.update.mock.calls[0].arguments, [sampleLead.id, dto]);
    assert.deepEqual(response, { statusCode: HttpStatus.OK, data: updated });
  });

  it('soft-deletes a lead', async () => {
    service.remove.mock.mockImplementationOnce(async () => undefined);

    const response = await controller.remove(sampleLead.id);

    assert.deepEqual(service.remove.mock.calls[0].arguments[0], sampleLead.id);
    assert.deepEqual(response, { statusCode: HttpStatus.OK });
  });

  it('restores a deleted lead', async () => {
    service.restore.mock.mockImplementationOnce(async () => sampleLead);

    const response = await controller.restore(sampleLead.id);

    assert.deepEqual(service.restore.mock.calls[0].arguments[0], sampleLead.id);
    assert.deepEqual(response, { statusCode: HttpStatus.OK, data: sampleLead });
  });
});
