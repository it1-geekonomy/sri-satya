import {
  BadRequestException,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';

describe('ServicesController', () => {
  let controller: ServicesController;
  const reflector = new Reflector();
  let serviceMock: {
    findPublicDropdown: ReturnType<typeof mock.fn>;
    findPublicBySlug: ReturnType<typeof mock.fn>;
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findDeleted: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
  };

  const sampleService = {
    id: '11111111-1111-4111-8111-111111111111',
    serviceName: 'Industrial Construction',
    title: 'Industrial & Factory Construction',
    slug: 'industrial-construction',
    shortDescription: 'Factory and industrial buildings',
    serviceImageUrl: 'https://cdn.example.com/services/industrial.webp',
    content: 'Industrial projects bring together large structures.',
    scopeItems: [
      {
        title: 'Factory and industrial buildings',
        description:
          'Civil construction for factory and industrial facilities.',
      },
    ],
    displayOrder: 1,
    status: ContentStatus.PUBLISHED,
    createdAt: new Date('2026-12-08T10:00:00.000Z'),
    updatedAt: new Date('2026-12-08T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    serviceMock = {
      findPublicDropdown: mock.fn(),
      findPublicBySlug: mock.fn(),
      create: mock.fn(),
      findAll: mock.fn(),
      findDeleted: mock.fn(),
      findOne: mock.fn(),
      restore: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [ServicesController],
      providers: [{ provide: ServicesService, useValue: serviceMock }],
    }).compile();

    controller = moduleRef.get(ServicesController);
  });

  it('marks public routes with @Public() and admin routes with @Roles(ADMIN)', () => {
    assert.equal(
      reflector.get<boolean>(IS_PUBLIC_KEY, controller.findPublicDropdown),
      true,
    );
    assert.equal(
      reflector.get<boolean>(IS_PUBLIC_KEY, controller.findPublicBySlug),
      true,
    );

    for (const handler of [
      controller.create,
      controller.findAll,
      controller.findDeleted,
      controller.findOne,
      controller.restore,
      controller.update,
      controller.remove,
    ]) {
      assert.deepEqual(reflector.get<UserRole[]>(ROLES_KEY, handler), [
        UserRole.ADMIN,
      ]);
    }
  });

  it('findPublicDropdown and findPublicBySlug delegate to service', async () => {
    const dropdownItems = [
      {
        slug: sampleService.slug,
        title: sampleService.title,
      },
    ];
    const withRelated = { ...sampleService, related: [] };
    serviceMock.findPublicDropdown.mock.mockImplementation(
      async () => dropdownItems,
    );
    serviceMock.findPublicBySlug.mock.mockImplementation(
      async () => withRelated,
    );

    assert.deepEqual(await controller.findPublicDropdown(), {
      statusCode: HttpStatus.OK,
      data: dropdownItems,
    });
    assert.deepEqual(
      await controller.findPublicBySlug('industrial-construction'),
      { statusCode: HttpStatus.OK, data: withRelated },
    );
  });

  it('create, findAll, findDeleted, findOne, update, restore, and remove return expected envelopes', async () => {
    const paginated = {
      data: [sampleService],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    serviceMock.create.mock.mockImplementation(async () => sampleService);
    serviceMock.findAll.mock.mockImplementation(async () => paginated);
    serviceMock.findDeleted.mock.mockImplementation(async () => paginated);
    serviceMock.findOne.mock.mockImplementation(async () => sampleService);
    serviceMock.update.mock.mockImplementation(async () => sampleService);
    serviceMock.restore.mock.mockImplementation(async () => sampleService);
    serviceMock.remove.mock.mockImplementation(async () => undefined);

    const createDto: CreateServiceDto = {
      serviceName: 'Industrial Construction',
      title: 'Industrial & Factory Construction',
    };
    assert.deepEqual(await controller.create(createDto, undefined), {
      statusCode: HttpStatus.CREATED,
      data: sampleService,
    });
    assert.deepEqual(await controller.findAll({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findDeleted({} as PaginationQueryDto), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findOne(sampleService.id), {
      statusCode: HttpStatus.OK,
      data: sampleService,
    });
    assert.deepEqual(
      await controller.update(
        sampleService.id,
        { title: 'Updated' },
        undefined,
      ),
      { statusCode: HttpStatus.OK, data: sampleService },
    );
    assert.deepEqual(await controller.restore(sampleService.id), {
      statusCode: HttpStatus.OK,
      data: sampleService,
    });
    assert.deepEqual(await controller.remove(sampleService.id), {
      statusCode: HttpStatus.OK,
    });
  });
});

describe('Services DTO Validation', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });

  it('parses multipart JSON scopeItems and trims CreateServiceDto fields', async () => {
    const dto = await pipe.transform(
      {
        serviceName: '  Industrial Construction  ',
        title: '  Industrial & Factory Construction  ',
        displayOrder: '1',
        scopeItems: JSON.stringify([
          {
            title: '  Factory buildings  ',
            description: '  Civil works.  ',
          },
        ]),
      },
      { type: 'body', metatype: CreateServiceDto },
    );

    assert.equal(dto.serviceName, 'Industrial Construction');
    assert.equal(dto.title, 'Industrial & Factory Construction');
    assert.equal(dto.displayOrder, 1);
    assert.equal(dto.scopeItems?.length, 1);
    assert.equal(dto.scopeItems?.[0].title, 'Factory buildings');
    assert.equal(dto.scopeItems?.[0].description, 'Civil works.');

    const singleObj = await pipe.transform(
      {
        serviceName: 'Industrial Construction',
        title: 'Service',
        scopeItems: JSON.stringify({
          title: 'Foundations',
          description: 'Structural frames.',
        }),
      },
      { type: 'body', metatype: CreateServiceDto },
    );
    assert.equal(singleObj.scopeItems?.length, 1);
    assert.equal(singleObj.scopeItems?.[0].title, 'Foundations');

    const swaggerCommaJoined = await pipe.transform(
      {
        serviceName: 'Industrial Construction',
        title: 'Service',
        scopeItems:
          '{"title":"Item 1","description":"Desc 1"},{"title":"Item 2","description":"Desc 2"}',
      },
      { type: 'body', metatype: CreateServiceDto },
    );
    assert.equal(swaggerCommaJoined.scopeItems?.length, 2);
    assert.equal(swaggerCommaJoined.scopeItems?.[1].title, 'Item 2');

    const repeatedFields = await pipe.transform(
      {
        serviceName: 'Industrial Construction',
        title: 'Service',
        scopeItems: [
          '{"title":"First","description":"One"}',
          '{"title":"Second","description":"Two"}',
        ],
      },
      { type: 'body', metatype: CreateServiceDto },
    );
    assert.equal(repeatedFields.scopeItems?.length, 2);
    assert.equal(repeatedFields.scopeItems?.[0].description, 'One');
  });

  it('rejects missing serviceName, invalid JSON or invalid scopeItems entries, and unknown fields', async () => {
    await assert.rejects(
      () =>
        pipe.transform(
          { title: 'Valid Title Only' },
          { type: 'body', metatype: CreateServiceDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          {
            serviceName: 'Valid Service',
            title: 'Valid',
            scopeItems: 'not-json',
          },
          { type: 'body', metatype: CreateServiceDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          {
            serviceName: 'Valid Service',
            title: 'Valid',
            scopeItems: [{ title: 'Only title' }],
          },
          { type: 'body', metatype: CreateServiceDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          {
            serviceName: 'Valid Service',
            title: 'Valid',
            serviceImageUrl: 'https://example.com/img.png',
          },
          { type: 'body', metatype: CreateServiceDto },
        ),
      BadRequestException,
    );
  });

  it('clears nullable UpdateServiceDto fields when null, empty, or "null" is passed', async () => {
    const dto = await pipe.transform(
      {
        shortDescription: null,
        content: 'null',
        metaTitle: null,
        metaDescription: 'null',
        title: undefined,
      },
      { type: 'body', metatype: UpdateServiceDto },
    );

    assert.equal(dto.shortDescription, null);
    assert.equal(dto.content, null);
    assert.equal(dto.metaTitle, null);
    assert.equal(dto.metaDescription, null);
    assert.equal(dto.title, undefined);

    const emptyDto = await pipe.transform(
      {
        shortDescription: '   ',
        content: '',
        metaTitle: '  ',
        metaDescription: '',
      },
      { type: 'body', metatype: UpdateServiceDto },
    );
    assert.equal(emptyDto.shortDescription, null);
    assert.equal(emptyDto.content, null);
    assert.equal(emptyDto.metaTitle, null);
    assert.equal(emptyDto.metaDescription, null);
  });
});
