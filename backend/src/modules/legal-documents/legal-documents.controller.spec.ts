import { Test, TestingModule } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../common/enums/legal-document-type.enum';
import { CreateLegalDocumentDto } from './dto/create-legal-document.dto';
import { QueryLegalDocumentsDto } from './dto/query-legal-documents.dto';
import { UpdateLegalDocumentDto } from './dto/update-legal-document.dto';
import { LegalDocumentsController } from './legal-documents.controller';
import { LegalDocumentsService } from './legal-documents.service';

const DOCUMENT_ID = '11111111-1111-4111-8111-111111111111';
const document = {
  id: DOCUMENT_ID,
  type: LegalDocumentType.TERMS_AND_CONDITIONS,
  title: 'Terms and Conditions',
  content: 'Terms content',
  status: ContentStatus.PUBLISHED,
};
const page = {
  data: [document],
  meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
};

describe('LegalDocumentsController', () => {
  let controller: LegalDocumentsController;
  let serviceMock: {
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findDeleted: ReturnType<typeof mock.fn>;
    findPublished: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    serviceMock = {
      create: mock.fn(async () => document),
      findAll: mock.fn(async () => page),
      findDeleted: mock.fn(async () => ({ ...page, data: [] })),
      findPublished: mock.fn(async () => document),
      findOne: mock.fn(async () => document),
      update: mock.fn(async () => document),
      remove: mock.fn(async () => undefined),
      restore: mock.fn(async () => document),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LegalDocumentsController],
      providers: [{ provide: LegalDocumentsService, useValue: serviceMock }],
    }).compile();
    controller = module.get<LegalDocumentsController>(LegalDocumentsController);
  });

  it('creates a legal document and returns 201', async () => {
    const dto: CreateLegalDocumentDto = {
      type: LegalDocumentType.TERMS_AND_CONDITIONS,
      title: document.title,
      content: document.content,
    };
    assert.deepEqual(await controller.create(dto), {
      statusCode: 201,
      data: document,
    });
    assert.deepEqual(serviceMock.create.mock.calls[0].arguments, [dto]);
  });

  it('passes list filters to the service', async () => {
    const query = {
      type: LegalDocumentType.PRIVACY_POLICY,
    } as QueryLegalDocumentsDto;
    assert.equal(await controller.findAll(query), page);
    assert.deepEqual(serviceMock.findAll.mock.calls[0].arguments, [query]);
  });

  it('lists deleted documents', async () => {
    const query = {} as QueryLegalDocumentsDto;
    assert.deepEqual(await controller.findDeleted(query), {
      ...page,
      data: [],
    });
    assert.deepEqual(serviceMock.findDeleted.mock.calls[0].arguments, [query]);
  });

  it('returns a published document by type', async () => {
    assert.equal(
      await controller.findPublished(LegalDocumentType.TERMS_AND_CONDITIONS),
      document,
    );
    assert.deepEqual(serviceMock.findPublished.mock.calls[0].arguments, [
      LegalDocumentType.TERMS_AND_CONDITIONS,
    ]);
  });

  it('gets a document by id', async () => {
    assert.deepEqual(await controller.findOne(DOCUMENT_ID), {
      statusCode: 200,
      data: document,
    });
  });

  it('updates a document', async () => {
    const dto: UpdateLegalDocumentDto = { title: 'Updated' };
    assert.deepEqual(await controller.update(DOCUMENT_ID, dto), {
      statusCode: 200,
      data: document,
    });
    assert.deepEqual(serviceMock.update.mock.calls[0].arguments, [
      DOCUMENT_ID,
      dto,
    ]);
  });

  it('soft deletes a document', async () => {
    assert.deepEqual(await controller.remove(DOCUMENT_ID), { statusCode: 200 });
    assert.deepEqual(serviceMock.remove.mock.calls[0].arguments, [DOCUMENT_ID]);
  });

  it('restores a document', async () => {
    assert.deepEqual(await controller.restore(DOCUMENT_ID), {
      statusCode: 200,
      data: document,
    });
    assert.deepEqual(serviceMock.restore.mock.calls[0].arguments, [
      DOCUMENT_ID,
    ]);
  });
});
