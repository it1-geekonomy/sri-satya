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
import { BlogsService } from './blogs.service';

describe('BlogsService', () => {
  let service: BlogsService;
  let callOrder: string[];
  let prismaMock: {
    $transaction: ReturnType<typeof mock.fn>;
    blog: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
    };
  };
  let cdnMock: {
    upload: ReturnType<typeof mock.fn>;
    delete: ReturnType<typeof mock.fn>;
  };

  const sampleCardFile: CdnFile = {
    originalname: 'card.webp',
    mimetype: 'image/webp',
    buffer: Buffer.from('card'),
    size: 4,
  };

  const sampleBannerFile: CdnFile = {
    originalname: 'banner.webp',
    mimetype: 'image/webp',
    buffer: Buffer.from('banner'),
    size: 6,
  };

  const sampleContentFile: CdnFile = {
    originalname: 'content.webp',
    mimetype: 'image/webp',
    buffer: Buffer.from('content'),
    size: 7,
  };

  const baseBlog = {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Annual Health Camp',
    slug: 'annual-health-camp',
    category: 'Healthcare',
    blogDate: new Date('2026-12-04T00:00:00.000Z'),
    shortDescription: 'Summary',
    contentBeforeImage: '<p>Before image</p>',
    contentAfterImage: '<p>After image</p>',
    cardImageUrl: 'https://cdn.example.com/blogs/old-card.webp',
    bannerImageUrl: 'https://cdn.example.com/blogs/old-banner.webp',
    contentImageUrl: 'https://cdn.example.com/blogs/old-content.webp',
    metaTitle: 'Health Camp Meta Title',
    metaDescription: 'Health camp meta description',
    status: PrismaContentStatus.draft,
    createdAt: new Date('2026-12-04T10:00:00.000Z'),
    updatedAt: new Date('2026-12-04T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    callOrder = [];
    let uploadCounter = 0;

    prismaMock = {
      $transaction: mock.fn(async (ops: Promise<unknown>[]) =>
        Promise.all(ops),
      ),
      blog: {
        create: mock.fn(async () => {
          callOrder.push('db.create');
          return baseBlog;
        }),
        findMany: mock.fn(async () => [baseBlog]),
        count: mock.fn(async () => 1),
        findFirst: mock.fn(async () => null),
        update: mock.fn(async () => {
          callOrder.push('db.update');
          return baseBlog;
        }),
      },
    };

    cdnMock = {
      upload: mock.fn(async (file: CdnFile) => {
        uploadCounter += 1;
        const url = `https://cdn.example.com/blogs/${uploadCounter}-${file.originalname}`;
        callOrder.push(`cdn.upload:${url}`);
        return url;
      }),
      delete: mock.fn(async (url?: string | null) => {
        callOrder.push(`cdn.delete:${url}`);
      }),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        BlogsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CdnService, useValue: cdnMock },
      ],
    }).compile();

    service = moduleRef.get(BlogsService);
  });

  describe('create', () => {
    it('throws BadRequestException when cardImage file is not provided', async () => {
      await assert.rejects(
        () =>
          service.create({
            title: 'Test',
            category: 'News',
            blogDate: '2026-12-04',
          }),
        BadRequestException,
      );
      assert.equal(cdnMock.upload.mock.callCount(), 0);
    });

    it('auto-generates unique slug with suffix when title slug already exists', async () => {
      let checkCount = 0;
      prismaMock.blog.findFirst.mock.mockImplementation(async () => {
        checkCount += 1;
        return checkCount === 1 ? { id: 'existing-id' } : null;
      });

      await service.create(
        {
          title: 'Annual Health Camp!',
          category: 'Healthcare',
          blogDate: '2026-12-04',
          metaTitle: '  Health Camp SEO Title  ',
          metaDescription: '  Health camp SEO description  ',
        },
        { cardImage: [sampleCardFile], contentImage: [sampleContentFile] },
      );

      const createArg = prismaMock.blog.create.mock.calls[0].arguments[0] as {
        data: {
          slug: string;
          status: PrismaContentStatus;
          metaTitle: string | null;
          metaDescription: string | null;
        };
      };
      assert.equal(createArg.data.slug, 'annual-health-camp-2');
      assert.equal(createArg.data.status, PrismaContentStatus.draft);
      assert.equal(createArg.data.metaTitle, 'Health Camp SEO Title');
      assert.equal(
        createArg.data.metaDescription,
        'Health camp SEO description',
      );
    });

    it('throws ConflictException when explicit slug already exists without uploading files', async () => {
      prismaMock.blog.findFirst.mock.mockImplementation(async () => ({
        id: 'existing-id',
      }));

      await assert.rejects(
        () =>
          service.create(
            {
              title: 'New Post',
              slug: 'Taken Slug',
              category: 'News',
              blogDate: '2026-12-04',
            },
            { cardImage: [sampleCardFile], contentImage: [sampleContentFile] },
          ),
        ConflictException,
      );
      assert.equal(cdnMock.upload.mock.callCount(), 0);
    });

    it('uploads cardImage, bannerImage, and contentImage and rolls all back if DB create fails', async () => {
      prismaMock.blog.create.mock.mockImplementation(async () => {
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
              title: 'Health Camp',
              category: 'Healthcare',
              blogDate: '2026-12-04',
              contentBeforeImage: '<p>Before</p>',
              contentAfterImage: '<p>After</p>',
            },
            {
              cardImage: [sampleCardFile],
              bannerImage: [sampleBannerFile],
              contentImage: [sampleContentFile],
            },
          ),
        ConflictException,
      );

      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/blogs/1-card.webp',
        'cdn.upload:https://cdn.example.com/blogs/2-banner.webp',
        'cdn.upload:https://cdn.example.com/blogs/3-content.webp',
        'db.create:fail',
        'cdn.delete:https://cdn.example.com/blogs/1-card.webp',
        'cdn.delete:https://cdn.example.com/blogs/2-banner.webp',
        'cdn.delete:https://cdn.example.com/blogs/3-content.webp',
      ]);
    });
  });

  describe('findAll & findDeleted & findAllPublic', () => {
    it('excludes soft-deleted rows by default and supports status, category, and search', async () => {
      await service.findAll({
        page: 2,
        limit: 5,
        status: ContentStatus.PUBLISHED,
        category: 'Healthcare',
        search: '  camp  ',
      });

      assert.deepEqual(prismaMock.blog.findMany.mock.calls[0].arguments[0], {
        where: {
          deletedAt: null,
          status: PrismaContentStatus.published,
          category: { equals: 'Healthcare', mode: 'insensitive' },
          OR: [
            { title: { contains: 'camp', mode: 'insensitive' } },
            { slug: { contains: 'camp', mode: 'insensitive' } },
            { category: { contains: 'camp', mode: 'insensitive' } },
            { shortDescription: { contains: 'camp', mode: 'insensitive' } },
          ],
        },
        orderBy: [{ blogDate: 'desc' }, { createdAt: 'desc' }],
        skip: 5,
        take: 5,
      });
    });

    it('findDeleted queries onlyDeleted newest first', async () => {
      await service.findDeleted({ page: 1, limit: 10 });

      assert.deepEqual(prismaMock.blog.findMany.mock.calls[0].arguments[0], {
        where: { deletedAt: { not: null } },
        orderBy: [{ deletedAt: 'desc' }],
        skip: 0,
        take: 10,
      });
    });

    it('findAllPublic enforces deletedAt=null, status=published, and selects card summary fields only', async () => {
      await service.findAllPublic({
        includeDeleted: true,
        onlyDeleted: true,
        status: ContentStatus.DRAFT,
        category: 'Education',
      });

      assert.deepEqual(prismaMock.blog.findMany.mock.calls[0].arguments[0], {
        where: {
          category: { equals: 'Education', mode: 'insensitive' },
          deletedAt: null,
          status: PrismaContentStatus.published,
        },
        orderBy: [{ blogDate: 'desc' }, { createdAt: 'desc' }],
        skip: 0,
        take: 20,
        select: {
          id: true,
          slug: true,
          title: true,
          category: true,
          blogDate: true,
          shortDescription: true,
          cardImageUrl: true,
          bannerImageUrl: true,
          contentImageUrl: true,
        },
      });
    });
  });

  describe('findPublishedBySlugWithRelated & findOne', () => {
    it('findPublishedBySlugWithRelated returns blog with paginated related blogs or throws NotFoundException', async () => {
      const relatedBlog = {
        id: '22222222-2222-4222-8222-222222222222',
        slug: 'related-camp',
        title: baseBlog.title,
        category: baseBlog.category,
        blogDate: baseBlog.blogDate,
        shortDescription: baseBlog.shortDescription,
        cardImageUrl: baseBlog.cardImageUrl,
        bannerImageUrl: baseBlog.bannerImageUrl,
        contentImageUrl: baseBlog.contentImageUrl,
      };
      prismaMock.blog.findFirst.mock.mockImplementation(async () => baseBlog);
      prismaMock.blog.findMany.mock.mockImplementation(async () => [
        relatedBlog,
      ]);
      prismaMock.blog.count.mock.mockImplementation(async () => 1);

      const found = await service.findPublishedBySlugWithRelated(
        'annual-health-camp',
        3,
        1,
      );
      assert.equal(found.id, baseBlog.id);
      assert.equal(found.contentBeforeImage, baseBlog.contentBeforeImage);
      assert.deepEqual(found.related, {
        data: [relatedBlog],
        meta: { total: 1, page: 1, limit: 3, totalPages: 1 },
      });
      assert.deepEqual(
        (
          prismaMock.blog.findMany.mock.calls[0].arguments[0] as {
            select?: unknown;
          }
        ).select,
        {
          id: true,
          slug: true,
          title: true,
          category: true,
          blogDate: true,
          shortDescription: true,
          cardImageUrl: true,
          bannerImageUrl: true,
          contentImageUrl: true,
        },
      );

      prismaMock.blog.findFirst.mock.mockImplementation(async () => null);
      await assert.rejects(
        () => service.findPublishedBySlugWithRelated('missing'),
        NotFoundException,
      );
    });

    it('findOne throws NotFoundException when blog is missing or soft-deleted', async () => {
      prismaMock.blog.findFirst.mock.mockImplementation(async () => null);
      await assert.rejects(
        () => service.findOne(baseBlog.id),
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('uploads new images, saves DB first, and deletes old CDN images only after DB succeeds', async () => {
      prismaMock.blog.findFirst.mock.mockImplementation(async () => baseBlog);

      await service.update(
        baseBlog.id,
        {
          title: 'Updated Camp',
          contentBeforeImage: '<p>Updated before</p>',
          contentAfterImage: '<p>Updated after</p>',
        },
        {
          cardImage: [sampleCardFile],
          bannerImage: [sampleBannerFile],
          contentImage: [sampleContentFile],
        },
      );

      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/blogs/1-card.webp',
        'cdn.upload:https://cdn.example.com/blogs/2-banner.webp',
        'cdn.upload:https://cdn.example.com/blogs/3-content.webp',
        'db.update',
        'cdn.delete:https://cdn.example.com/blogs/old-card.webp',
        'cdn.delete:https://cdn.example.com/blogs/old-banner.webp',
        'cdn.delete:https://cdn.example.com/blogs/old-content.webp',
      ]);
    });

    it('keeps old CDN images and rolls back new uploads if DB update fails', async () => {
      prismaMock.blog.findFirst.mock.mockImplementation(async () => baseBlog);
      prismaMock.blog.update.mock.mockImplementation(async () => {
        callOrder.push('db.update:fail');
        throw new Error('DB update failed');
      });

      await assert.rejects(
        () =>
          service.update(
            baseBlog.id,
            { title: 'Updated Camp' },
            { cardImage: [sampleCardFile] },
          ),
        /DB update failed/,
      );

      assert.deepEqual(callOrder, [
        'cdn.upload:https://cdn.example.com/blogs/1-card.webp',
        'db.update:fail',
        'cdn.delete:https://cdn.example.com/blogs/1-card.webp',
      ]);
    });
  });

  describe('remove & restore', () => {
    it('remove soft-deletes without deleting images from R2', async () => {
      prismaMock.blog.findFirst.mock.mockImplementation(async () => baseBlog);

      await service.remove(baseBlog.id);

      assert.equal(cdnMock.delete.mock.callCount(), 0);
      const updateArg = prismaMock.blog.update.mock.calls[0].arguments[0] as {
        where: { id: string };
        data: { deletedAt: Date };
      };
      assert.equal(updateArg.where.id, baseBlog.id);
      assert.ok(updateArg.data.deletedAt instanceof Date);
    });

    it('restore clears deletedAt or throws NotFoundException when not deleted', async () => {
      prismaMock.blog.findFirst.mock.mockImplementation(async () => null);
      await assert.rejects(
        () => service.restore(baseBlog.id),
        NotFoundException,
      );

      prismaMock.blog.findFirst.mock.mockImplementation(async () => ({
        ...baseBlog,
        deletedAt: new Date(),
      }));
      await service.restore(baseBlog.id);
      assert.deepEqual(prismaMock.blog.update.mock.calls[0].arguments[0], {
        where: { id: baseBlog.id },
        data: { deletedAt: null },
      });
    });
  });
});
