import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ContentStatus as PrismaContentStatus,
  LegalDocumentType as PrismaLegalDocumentType,
} from '@prisma/client';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../common/enums/legal-document-type.enum';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLegalDocumentDto } from './dto/create-legal-document.dto';
import { QueryLegalDocumentsDto } from './dto/query-legal-documents.dto';
import { UpdateLegalDocumentDto } from './dto/update-legal-document.dto';
import { LegalDocumentsService } from './legal-documents.service';

const DOCUMENT_ID = '11111111-1111-4111-8111-111111111111';
const makeDocument = (overrides: Record<string, unknown> = {}) => ({
  id: DOCUMENT_ID,
  type: PrismaLegalDocumentType.terms_and_conditions,
  title: 'Terms and Conditions',
  content: 'Terms content',
  status: PrismaContentStatus.draft,
  createdAt: new Date('2026-12-05T10:00:00Z'),
  updatedAt: new Date('2026-12-05T10:00:00Z'),
  deletedAt: null,
  ...overrides,
});

describe('LegalDocumentsService', () => {
  let service: LegalDocumentsService;
  let prismaMock: {
    legalDocument: {
      count: ReturnType<typeof mock.fn>;
      create: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      findUnique: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
    };
    $transaction: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    prismaMock = {
      legalDocument: {
        count: mock.fn(async () => 0),
        create: mock.fn(async ({ data }: { data: unknown }) =>
          makeDocument(data as Record<string, unknown>),
        ),
        findFirst: mock.fn(),
        findMany: mock.fn(async () => []),
        findUnique: mock.fn(),
        update: mock.fn(async ({ data }: { data: unknown }) =>
          makeDocument(data as Record<string, unknown>),
        ),
      },
      $transaction: mock.fn(async (arg: unknown) => {
        if (typeof arg === 'function') {
          return (arg as (tx: unknown) => unknown)(prismaMock);
        }
        return Promise.all(arg as Promise<unknown>[]);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LegalDocumentsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<LegalDocumentsService>(LegalDocumentsService);
  });

  it('creates a draft legal document with the requested type', async () => {
    const dto: CreateLegalDocumentDto = {
      type: LegalDocumentType.TERMS_AND_CONDITIONS,
      title: 'Terms and Conditions',
      content: 'Terms content',
    };

    await service.create(dto);
    assert.deepEqual(
      prismaMock.legalDocument.create.mock.calls[0].arguments[0],
      {
        data: {
          type: LegalDocumentType.TERMS_AND_CONDITIONS,
          title: dto.title,
          content: dto.content,
          status: ContentStatus.DRAFT,
        },
      },
    );
    assert.equal(prismaMock.legalDocument.findFirst.mock.callCount(), 0);
  });

  it('rejects a second published document of the same type', async () => {
    prismaMock.legalDocument.findFirst.mock.mockImplementationOnce(
      async () => ({ id: 'existing-published-document' }),
    );

    await assert.rejects(
      () =>
        service.create({
          type: LegalDocumentType.TERMS_AND_CONDITIONS,
          title: 'New terms',
          content: 'New content',
          status: ContentStatus.PUBLISHED,
        }),
      ConflictException,
    );
    assert.equal(prismaMock.legalDocument.create.mock.callCount(), 0);
  });

  it('filters the list by type, status, and search term', async () => {
    const query = {
      page: 2,
      limit: 5,
      type: LegalDocumentType.PRIVACY_POLICY,
      status: ContentStatus.PUBLISHED,
      search: ' privacy ',
    } as QueryLegalDocumentsDto;
    await service.findAll(query);

    const args = prismaMock.legalDocument.findMany.mock.calls[0]
      .arguments[0] as Record<string, any>;
    assert.deepEqual(args.where, {
      deletedAt: null,
      type: PrismaLegalDocumentType.privacy_policy,
      status: PrismaContentStatus.published,
      OR: [
        { title: { contains: 'privacy', mode: 'insensitive' } },
        { content: { contains: 'privacy', mode: 'insensitive' } },
      ],
    });
    assert.equal(args.skip, 5);
    assert.equal(args.take, 5);
  });

  it('returns the published document for its type', async () => {
    const document = makeDocument({ status: PrismaContentStatus.published });
    prismaMock.legalDocument.findFirst.mock.mockImplementationOnce(
      async () => document,
    );

    assert.equal(
      await service.findPublished(LegalDocumentType.TERMS_AND_CONDITIONS),
      document,
    );
    assert.deepEqual(
      prismaMock.legalDocument.findFirst.mock.calls[0].arguments[0],
      {
        where: {
          type: PrismaLegalDocumentType.terms_and_conditions,
          status: PrismaContentStatus.published,
          deletedAt: null,
        },
        orderBy: { updatedAt: 'desc' },
      },
    );
  });

  it('throws not found when an active document id does not exist', async () => {
    prismaMock.legalDocument.findFirst.mock.mockImplementationOnce(
      async () => null,
    );
    await assert.rejects(() => service.findOne(DOCUMENT_ID), NotFoundException);
  });

  it('updates a document and trims its title', async () => {
    const document = makeDocument();
    prismaMock.legalDocument.findFirst.mock.mockImplementationOnce(
      async () => document,
    );
    const dto: UpdateLegalDocumentDto = { title: ' Updated title ' };

    await service.update(DOCUMENT_ID, dto);
    assert.deepEqual(
      prismaMock.legalDocument.update.mock.calls[0].arguments[0],
      {
        where: { id: DOCUMENT_ID },
        data: {
          type: undefined,
          title: 'Updated title',
          content: undefined,
          status: undefined,
        },
      },
    );
  });

  it('soft deletes a document', async () => {
    prismaMock.legalDocument.findFirst.mock.mockImplementationOnce(async () =>
      makeDocument(),
    );
    await service.remove(DOCUMENT_ID);

    const args = prismaMock.legalDocument.update.mock.calls[0].arguments[0] as {
      where: unknown;
      data: { deletedAt: Date };
    };
    assert.deepEqual(args.where, { id: DOCUMENT_ID });
    assert.ok(args.data.deletedAt instanceof Date);
  });

  it('rejects restoring a published document if that type is already published', async () => {
    prismaMock.legalDocument.findUnique.mock.mockImplementationOnce(async () =>
      makeDocument({
        status: PrismaContentStatus.published,
        deletedAt: new Date(),
      }),
    );
    prismaMock.legalDocument.findFirst.mock.mockImplementationOnce(
      async () => ({ id: 'another-published-document' }),
    );

    await assert.rejects(() => service.restore(DOCUMENT_ID), ConflictException);
    assert.equal(prismaMock.legalDocument.update.mock.callCount(), 0);
  });

  it('rejects restoring an active document', async () => {
    prismaMock.legalDocument.findUnique.mock.mockImplementationOnce(async () =>
      makeDocument(),
    );
    await assert.rejects(
      () => service.restore(DOCUMENT_ID),
      BadRequestException,
    );
  });
});
