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
import { BlogsController } from './blogs.controller';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { QueryBlogsDto } from './dto/query-blogs.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

describe('BlogsController', () => {
  let controller: BlogsController;
  let serviceMock: {
    findAllPublic: ReturnType<typeof mock.fn>;
    findPublishedBySlugWithRelated: ReturnType<typeof mock.fn>;
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findDeleted: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
  };

  const sampleBlog = {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Annual Health Camp',
    slug: 'annual-health-camp',
    category: 'Healthcare',
    blogDate: new Date('2026-12-04T00:00:00.000Z'),
    shortDescription: 'Summary',
    contentBeforeImage: '<p>Before body</p>',
    contentAfterImage: '<p>After body</p>',
    cardImageUrl: 'https://cdn.example.com/blogs/card.webp',
    bannerImageUrl: null,
    contentImageUrl: 'https://cdn.example.com/blogs/content.webp',
    status: ContentStatus.PUBLISHED,
    createdAt: new Date('2026-12-04T10:00:00.000Z'),
    updatedAt: new Date('2026-12-04T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    serviceMock = {
      findAllPublic: mock.fn(),
      findPublishedBySlugWithRelated: mock.fn(),
      create: mock.fn(),
      findAll: mock.fn(),
      findDeleted: mock.fn(),
      findOne: mock.fn(),
      restore: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [BlogsController],
      providers: [{ provide: BlogsService, useValue: serviceMock }],
    }).compile();

    controller = moduleRef.get(BlogsController);
  });

  it('findPublished delegates query to service.findAllPublic', async () => {
    const paginated = {
      data: [sampleBlog],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    serviceMock.findAllPublic.mock.mockImplementation(async () => paginated);

    const query: QueryBlogsDto = { category: 'Healthcare' };
    const res = await controller.findPublished(query);

    assert.deepEqual(res, { statusCode: HttpStatus.OK, ...paginated });
    assert.deepEqual(
      serviceMock.findAllPublic.mock.calls[0].arguments[0],
      query,
    );
  });

  it('findPublishedBySlug returns 200 and blog with related data', async () => {
    const withRelated = {
      ...sampleBlog,
      related: {
        data: [],
        meta: { total: 0, page: 1, limit: 3, totalPages: 1 },
      },
    };
    serviceMock.findPublishedBySlugWithRelated.mock.mockImplementation(
      async () => withRelated,
    );

    const res = await controller.findPublishedBySlug(
      'annual-health-camp',
      '3',
      '1',
    );

    assert.deepEqual(res, { statusCode: HttpStatus.OK, data: withRelated });
    assert.deepEqual(
      serviceMock.findPublishedBySlugWithRelated.mock.calls[0].arguments,
      ['annual-health-camp', 3, 1],
    );
  });

  it('create returns 201 and created blog', async () => {
    serviceMock.create.mock.mockImplementation(async () => sampleBlog);

    const dto: CreateBlogDto = {
      title: 'Annual Health Camp',
      category: 'Healthcare',
      blogDate: '2026-12-04',
    };
    const res = await controller.create(dto, undefined);

    assert.deepEqual(res, { statusCode: HttpStatus.CREATED, data: sampleBlog });
  });

  it('findAll and findDeleted delegate to service', async () => {
    const paginated = {
      data: [sampleBlog],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    serviceMock.findAll.mock.mockImplementation(async () => paginated);
    serviceMock.findDeleted.mock.mockImplementation(async () => paginated);

    assert.deepEqual(await controller.findAll({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findDeleted({} as PaginationQueryDto), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
  });

  it('findOne, update, restore, and remove return expected envelopes', async () => {
    serviceMock.findOne.mock.mockImplementation(async () => sampleBlog);
    serviceMock.update.mock.mockImplementation(async () => sampleBlog);
    serviceMock.restore.mock.mockImplementation(async () => sampleBlog);
    serviceMock.remove.mock.mockImplementation(async () => undefined);

    assert.deepEqual(await controller.findOne(sampleBlog.id), {
      statusCode: HttpStatus.OK,
      data: sampleBlog,
    });
    assert.deepEqual(
      await controller.update(sampleBlog.id, { title: 'Updated' }, undefined),
      { statusCode: HttpStatus.OK, data: sampleBlog },
    );
    assert.deepEqual(await controller.restore(sampleBlog.id), {
      statusCode: HttpStatus.OK,
      data: sampleBlog,
    });
    assert.deepEqual(await controller.remove(sampleBlog.id), {
      statusCode: HttpStatus.OK,
    });
  });
});

describe('Blogs DTO Validation', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });

  it('trims CreateBlogDto fields and validates blogDate', async () => {
    const dto = await pipe.transform(
      {
        title: '  Health Camp  ',
        category: '  Healthcare  ',
        blogDate: '2026-12-04',
      },
      { type: 'body', metatype: CreateBlogDto },
    );

    assert.equal(dto.title, 'Health Camp');
    assert.equal(dto.category, 'Healthcare');
  });

  it('rejects invalid blogDate or whitespace-only title', async () => {
    await assert.rejects(
      () =>
        pipe.transform(
          { title: '   ', category: 'News', blogDate: '2026-12-04' },
          { type: 'body', metatype: CreateBlogDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          { title: 'Valid', category: 'News', blogDate: 'not-a-date' },
          { type: 'body', metatype: CreateBlogDto },
        ),
      BadRequestException,
    );
  });

  it('clears nullable UpdateBlogDto fields when null, empty, or "null" is passed', async () => {
    const dto = await pipe.transform(
      {
        shortDescription: null,
        contentBeforeImage: '   ',
        contentAfterImage: 'null',
        metaTitle: null,
        metaDescription: 'null',
      },
      { type: 'body', metatype: UpdateBlogDto },
    );

    assert.equal(dto.shortDescription, null);
    assert.equal(dto.contentBeforeImage, null);
    assert.equal(dto.contentAfterImage, null);
    assert.equal(dto.metaTitle, null);
    assert.equal(dto.metaDescription, null);
    assert.equal(dto.title, undefined);
  });
});
