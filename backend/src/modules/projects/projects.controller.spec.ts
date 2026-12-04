import { HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { ProjectsController } from './projects.controller';
import { ProjectsService, ProjectUploadFiles } from './projects.service';

const sampleProject = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Highway Corridor',
  slug: 'highway-corridor',
  category: 'Highways',
  clientName: 'NHAI',
  location: 'Karnataka',
  serviceScope: 'EPC',
  projectCostCrore: 245.5,
  shortDescription: 'Short desc',
  content: 'Full content',
  cardImageUrl: 'https://cdn.example.com/projects/cards/card.webp',
  bannerImageUrl: null,
  galleryImages: [],
  isFeatured: false,
  displayOrder: 1,
  status: ContentStatus.DRAFT,
  createdAt: new Date('2026-12-04T10:00:00.000Z'),
  updatedAt: new Date('2026-12-04T10:00:00.000Z'),
  deletedAt: null,
};

describe('ProjectsController', () => {
  let controller: ProjectsController;
  const reflector = new Reflector();
  let projectsServiceMock: {
    findAllPublished: ReturnType<typeof mock.fn>;
    findPublishedBySlug: ReturnType<typeof mock.fn>;
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    projectsServiceMock = {
      findAllPublished: mock.fn(),
      findPublishedBySlug: mock.fn(),
      create: mock.fn(),
      findAll: mock.fn(),
      findOne: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
      restore: mock.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: projectsServiceMock }],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
  });

  it('marks public routes with @Public() and admin routes with @Roles(ADMIN)', () => {
    assert.equal(
      reflector.get<boolean>(IS_PUBLIC_KEY, controller.findAllPublished),
      true,
    );
    assert.equal(
      reflector.get<boolean>(IS_PUBLIC_KEY, controller.findPublishedBySlug),
      true,
    );

    for (const handler of [
      controller.create,
      controller.findAll,
      controller.findAllDeleted,
      controller.findOne,
      controller.update,
      controller.remove,
      controller.restore,
    ]) {
      assert.deepEqual(reflector.get<UserRole[]>(ROLES_KEY, handler), [
        UserRole.ADMIN,
      ]);
    }
  });

  it('findAllPublished delegates to service', async () => {
    const paginated = {
      data: [sampleProject],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    projectsServiceMock.findAllPublished.mock.mockImplementationOnce(
      async () => paginated,
    );

    const res = await controller.findAllPublished({ page: 1, limit: 20 });

    assert.deepEqual(
      projectsServiceMock.findAllPublished.mock.calls[0].arguments[0],
      { page: 1, limit: 20 },
    );
    assert.deepEqual(res, paginated);
  });

  it('findPublishedBySlug returns 200 and project data', async () => {
    projectsServiceMock.findPublishedBySlug.mock.mockImplementationOnce(
      async () => sampleProject,
    );

    const res = await controller.findPublishedBySlug('highway-corridor');

    assert.equal(
      projectsServiceMock.findPublishedBySlug.mock.calls[0].arguments[0],
      'highway-corridor',
    );
    assert.deepEqual(res, { statusCode: HttpStatus.OK, data: sampleProject });
  });

  it('create delegates dto and uploaded files and returns 201', async () => {
    const dto = { title: 'Highway Corridor', category: 'Highways' };
    const files: ProjectUploadFiles = {
      cardImage: [
        {
          originalname: 'card.webp',
          mimetype: 'image/webp',
          buffer: Buffer.from('img'),
          size: 3,
        },
      ],
    };
    projectsServiceMock.create.mock.mockImplementationOnce(
      async () => sampleProject,
    );

    const res = await controller.create(dto, files);

    assert.deepEqual(projectsServiceMock.create.mock.calls[0].arguments, [
      dto,
      files,
    ]);
    assert.deepEqual(res, {
      statusCode: HttpStatus.CREATED,
      data: sampleProject,
    });
  });

  it('findAll delegates query to service', async () => {
    const paginated = {
      data: [sampleProject],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    projectsServiceMock.findAll.mock.mockImplementationOnce(
      async () => paginated,
    );

    const res = await controller.findAll({ category: 'Highways' });

    assert.deepEqual(projectsServiceMock.findAll.mock.calls[0].arguments[0], {
      category: 'Highways',
    });
    assert.deepEqual(res, paginated);
  });

  it('findAllDeleted forces onlyDeleted=true when calling service.findAll', async () => {
    const paginated = {
      data: [{ ...sampleProject, deletedAt: new Date() }],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    projectsServiceMock.findAll.mock.mockImplementationOnce(
      async () => paginated,
    );

    const res = await controller.findAllDeleted({ page: 1, limit: 10 });

    assert.deepEqual(projectsServiceMock.findAll.mock.calls[0].arguments[0], {
      page: 1,
      limit: 10,
      onlyDeleted: true,
    });
    assert.deepEqual(res, paginated);
  });

  it('findOne returns 200 and project data', async () => {
    projectsServiceMock.findOne.mock.mockImplementationOnce(
      async () => sampleProject,
    );

    const res = await controller.findOne(sampleProject.id);

    assert.equal(
      projectsServiceMock.findOne.mock.calls[0].arguments[0],
      sampleProject.id,
    );
    assert.deepEqual(res, { statusCode: HttpStatus.OK, data: sampleProject });
  });

  it('update delegates id, dto, and files and returns 200', async () => {
    const dto = { title: 'Updated Corridor' };
    const files: ProjectUploadFiles = {};
    const updated = { ...sampleProject, title: 'Updated Corridor' };
    projectsServiceMock.update.mock.mockImplementationOnce(async () => updated);

    const res = await controller.update(sampleProject.id, dto, files);

    assert.deepEqual(projectsServiceMock.update.mock.calls[0].arguments, [
      sampleProject.id,
      dto,
      files,
    ]);
    assert.deepEqual(res, { statusCode: HttpStatus.OK, data: updated });
  });

  it('remove soft-deletes and returns 200', async () => {
    projectsServiceMock.remove.mock.mockImplementationOnce(
      async () => undefined,
    );

    const res = await controller.remove(sampleProject.id);

    assert.equal(
      projectsServiceMock.remove.mock.calls[0].arguments[0],
      sampleProject.id,
    );
    assert.deepEqual(res, { statusCode: HttpStatus.OK });
  });

  it('restore restores soft-deleted project and returns 200', async () => {
    projectsServiceMock.restore.mock.mockImplementationOnce(
      async () => sampleProject,
    );

    const res = await controller.restore(sampleProject.id);

    assert.equal(
      projectsServiceMock.restore.mock.calls[0].arguments[0],
      sampleProject.id,
    );
    assert.deepEqual(res, { statusCode: HttpStatus.OK, data: sampleProject });
  });
});
