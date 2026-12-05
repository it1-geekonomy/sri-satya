import { Test, TestingModule } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { ClientQueryDto } from './dto/client-query.dto';
import {
  CreateClientMultipartDto,
  UpdateClientMultipartDto,
} from './dto/client-multipart.dto';
import { ClientsController } from './clients.controller';
import { ClientsService } from './clients.service';

const CLIENT_ID = '11111111-1111-4111-8111-111111111111';
const client = {
  id: CLIENT_ID,
  name: 'Acme Corp',
  logoUrl: 'https://cdn.example.com/clients/logo.webp',
  displayOrder: 1,
  status: ContentStatus.PUBLISHED,
};
const page = {
  data: [client],
  meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
};

describe('ClientsController', () => {
  let controller: ClientsController;
  let serviceMock: {
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findDeleted: ReturnType<typeof mock.fn>;
    findPublished: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    serviceMock = {
      create: mock.fn(async () => client),
      findAll: mock.fn(async () => page),
      findDeleted: mock.fn(async () => ({ ...page, data: [] })),
      findPublished: mock.fn(async () => page),
      findOne: mock.fn(async () => client),
      update: mock.fn(async () => client),
      restore: mock.fn(async () => client),
      remove: mock.fn(async () => undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClientsController],
      providers: [{ provide: ClientsService, useValue: serviceMock }],
    }).compile();

    controller = module.get<ClientsController>(ClientsController);
  });

  it('passes the logo file to create and returns a created response', async () => {
    const dto: CreateClientMultipartDto = {
      name: 'Acme Corp',
      displayOrder: 1,
      status: ContentStatus.DRAFT,
    };
    const logo = {
      originalname: 'logo.webp',
      mimetype: 'image/webp',
      buffer: Buffer.from('image'),
      size: 5,
    };

    const result = await controller.create(dto, { logo: [logo] });
    assert.deepEqual(serviceMock.create.mock.calls[0].arguments, [
      dto,
      { logo },
    ]);
    assert.deepEqual(result, {
      statusCode: 201,
      message: 'Client created successfully',
      data: client,
    });
  });

  it('returns an empty-list message for the CMS list', async () => {
    serviceMock.findAll.mock.mockImplementationOnce(async () => ({
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 1 },
    }));

    const result = await controller.findAll({} as ClientQueryDto);
    assert.equal(result.statusCode, 200);
    assert.equal(result.message, 'No clients found');
    assert.deepEqual(serviceMock.findAll.mock.calls[0].arguments, [{}]);
  });

  it('lists deleted clients through the trash service method', async () => {
    const query = { page: 2, limit: 10 } as ClientQueryDto;
    const result = await controller.findDeleted(query);

    assert.deepEqual(serviceMock.findDeleted.mock.calls[0].arguments, [query]);
    assert.equal(result.message, 'Deleted clients fetched successfully');
  });

  it('lists published clients and returns the published message', async () => {
    const query = {} as ClientQueryDto;
    const result = await controller.findPublished(query);

    assert.deepEqual(serviceMock.findPublished.mock.calls[0].arguments, [
      query,
    ]);
    assert.equal(result.message, 'Published clients fetched successfully');
  });

  it('returns one client by id', async () => {
    const result = await controller.findOne(CLIENT_ID);
    assert.deepEqual(serviceMock.findOne.mock.calls[0].arguments, [CLIENT_ID]);
    assert.deepEqual(result, {
      statusCode: 200,
      message: 'Client fetched successfully',
      data: client,
    });
  });

  it('passes update DTO and uploaded logo to the service', async () => {
    const dto: UpdateClientMultipartDto = { name: 'Updated' };
    const logo = {
      originalname: 'new-logo.webp',
      mimetype: 'image/webp',
      buffer: Buffer.from('image'),
      size: 5,
    };
    const result = await controller.update(CLIENT_ID, dto, { logo: [logo] });

    assert.deepEqual(serviceMock.update.mock.calls[0].arguments, [
      CLIENT_ID,
      dto,
      { logo },
    ]);
    assert.equal(result.message, 'Client updated successfully');
    assert.equal(result.data, client);
  });

  it('restores a client and returns the standard response', async () => {
    const result = await controller.restore(CLIENT_ID);
    assert.deepEqual(serviceMock.restore.mock.calls[0].arguments, [CLIENT_ID]);
    assert.equal(result.message, 'Client restored successfully');
    assert.equal(result.data, client);
  });

  it('deletes a client and returns a success message', async () => {
    const result = await controller.remove(CLIENT_ID);
    assert.deepEqual(serviceMock.remove.mock.calls[0].arguments, [CLIENT_ID]);
    assert.deepEqual(result, {
      statusCode: 200,
      message: 'Client deleted successfully',
    });
  });
});
