import {
  BadRequestException,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CreateHomeStatDto } from './dto/create-home-stat.dto';
import { QueryHomeStatsDto } from './dto/query-home-stats.dto';
import { HomeStatsController } from './home-stats.controller';
import { HomeStatsService } from './home-stats.service';

describe('HomeStatsController', () => {
  let controller: HomeStatsController;
  let serviceMock: {
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findDeleted: ReturnType<typeof mock.fn>;
    findPublic: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
  };

  const sampleStat = {
    id: '11111111-1111-4111-8111-111111111111',
    statValue: '150+',
    label: 'Community Programs',
    displayOrder: 1,
    status: ContentStatus.PUBLISHED,
    createdAt: new Date('2026-12-04T10:00:00.000Z'),
    updatedAt: new Date('2026-12-04T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    serviceMock = {
      create: mock.fn(),
      findAll: mock.fn(),
      findDeleted: mock.fn(),
      findPublic: mock.fn(),
      findOne: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
      restore: mock.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [HomeStatsController],
      providers: [{ provide: HomeStatsService, useValue: serviceMock }],
    }).compile();

    controller = moduleRef.get(HomeStatsController);
  });

  it('create returns 201 statusCode and created data', async () => {
    serviceMock.create.mock.mockImplementation(async () => sampleStat);

    const dto: CreateHomeStatDto = {
      statValue: '150+',
      label: 'Community Programs',
    };
    const res = await controller.create(dto);

    assert.deepEqual(res, {
      statusCode: HttpStatus.CREATED,
      data: sampleStat,
    });
    assert.deepEqual(serviceMock.create.mock.calls[0].arguments[0], dto);
  });

  it('findAll delegates query to service', async () => {
    const paginated = {
      data: [sampleStat],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    serviceMock.findAll.mock.mockImplementation(async () => paginated);

    const query: QueryHomeStatsDto = { page: 1, limit: 20 };
    const res = await controller.findAll(query);

    assert.deepEqual(res, paginated);
    assert.deepEqual(serviceMock.findAll.mock.calls[0].arguments[0], query);
  });

  it('findPublic returns 200 statusCode and published data', async () => {
    serviceMock.findPublic.mock.mockImplementation(async () => [sampleStat]);

    const res = await controller.findPublic();

    assert.deepEqual(res, {
      statusCode: HttpStatus.OK,
      data: [sampleStat],
    });
  });

  it('findDeleted delegates trash query to service.findDeleted', async () => {
    const trash = {
      data: [{ ...sampleStat, deletedAt: new Date() }],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    serviceMock.findDeleted.mock.mockImplementation(async () => trash);

    const query: PaginationQueryDto = { page: 1, limit: 20 };
    const res = await controller.findDeleted(query);

    assert.deepEqual(res, trash);
    assert.deepEqual(serviceMock.findDeleted.mock.calls[0].arguments[0], query);
  });

  it('findOne returns 200 statusCode and stat data', async () => {
    serviceMock.findOne.mock.mockImplementation(async () => sampleStat);

    const res = await controller.findOne(sampleStat.id);

    assert.deepEqual(res, {
      statusCode: HttpStatus.OK,
      data: sampleStat,
    });
  });

  it('update returns 200 statusCode and updated data', async () => {
    const updated = { ...sampleStat, statValue: '200+' };
    serviceMock.update.mock.mockImplementation(async () => updated);

    const res = await controller.update(sampleStat.id, { statValue: '200+' });

    assert.deepEqual(res, {
      statusCode: HttpStatus.OK,
      data: updated,
    });
  });

  it('remove calls service.remove and returns 200 statusCode', async () => {
    serviceMock.remove.mock.mockImplementation(async () => undefined);

    const res = await controller.remove(sampleStat.id);

    assert.deepEqual(res, { statusCode: HttpStatus.OK });
    assert.equal(serviceMock.remove.mock.calls[0].arguments[0], sampleStat.id);
  });

  it('restore returns 200 statusCode and restored stat', async () => {
    serviceMock.restore.mock.mockImplementation(async () => sampleStat);

    const res = await controller.restore(sampleStat.id);

    assert.deepEqual(res, {
      statusCode: HttpStatus.OK,
      data: sampleStat,
    });
  });
});

describe('HomeStats DTO Validation', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });

  it('trims statValue and label and transforms displayOrder', async () => {
    const dto = await pipe.transform(
      {
        statValue: '  500+  ',
        label: '  Lives Touched  ',
        displayOrder: '2',
        status: 'published',
      },
      { type: 'body', metatype: CreateHomeStatDto },
    );

    assert.equal(dto.statValue, '500+');
    assert.equal(dto.label, 'Lives Touched');
    assert.equal(dto.displayOrder, 2);
    assert.equal(dto.status, ContentStatus.PUBLISHED);
  });

  it('rejects empty statValue, oversized statValue, and invalid status', async () => {
    await assert.rejects(
      () =>
        pipe.transform(
          { statValue: '   ', label: 'Valid' },
          { type: 'body', metatype: CreateHomeStatDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          { statValue: '123456789012345678901', label: 'Valid' },
          { type: 'body', metatype: CreateHomeStatDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          { statValue: '10+', label: 'Valid', status: 'invalid' },
          { type: 'body', metatype: CreateHomeStatDto },
        ),
      BadRequestException,
    );
  });

  it('transforms QueryHomeStatsDto boolean and numeric params', async () => {
    const query = await pipe.transform(
      {
        page: '2',
        limit: '10',
        onlyDeleted: 'true',
        status: 'draft',
      },
      { type: 'query', metatype: QueryHomeStatsDto },
    );

    assert.equal(query.page, 2);
    assert.equal(query.limit, 10);
    assert.equal(query.onlyDeleted, true);
    assert.equal(query.status, ContentStatus.DRAFT);
  });
});
