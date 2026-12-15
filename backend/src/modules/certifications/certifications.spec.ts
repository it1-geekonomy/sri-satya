import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { AppModule } from '../../app.module';
import { ResponseTransformInterceptor } from '../../common/interceptors/response-transform.interceptor';
import { CertificationsService } from './certifications.service';
import { CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('Certifications API', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let base: string;
  let token: string;
  const tag = randomUUID();
  const ids: string[] = [];
  const s3Commands: string[] = [];
  let userId: string;

  const validFile = (name = 'certificate.png') => ({
    content: new Uint8Array([1, 2, 3]),
    type: 'image/png',
    name,
  });

  function form(
    fields: Record<string, string | number | null | undefined> = {},
    file?: { content: BlobPart; type: string; name: string },
  ): FormData {
    const f = new FormData();
    for (const [k, v] of Object.entries(fields)) {
      if (v !== undefined) f.append(k, String(v));
    }
    if (file) {
      f.append(
        'file',
        new Blob([file.content], { type: file.type }),
        file.name,
      );
    }
    return f;
  }

  async function request(
    path: string,
    method = 'GET',
    body?: FormData | object,
    admin = true,
  ) {
    const isForm = body instanceof FormData;
    return fetch(base + path, {
      method,
      headers: {
        ...(isForm ? {} : { 'Content-Type': 'application/json' }),
        ...(admin ? { Authorization: `Bearer ${token}` } : {}),
      },
      body:
        body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  }

  before(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    // Stub S3 network calls while keeping CdnService validation and key generation intact.
    const cdn = (
      moduleRef.get(CertificationsService) as unknown as {
        cdnService: CdnService;
      }
    ).cdnService;
    (
      cdn as unknown as { client: { send: (c: object) => Promise<object> } }
    ).client.send = async (cmd: object) => {
      s3Commands.push(cmd.constructor.name);
      return {};
    };

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalInterceptors(new ResponseTransformInterceptor());
    app.setGlobalPrefix('api');
    await app.listen(0, '127.0.0.1');
    base = (await app.getUrl()) + '/api/certifications';
    prisma = app.get(PrismaService);
    const user = await prisma.user.create({
      data: {
        fullName: 'Certification API test',
        email: `cert-${tag}@example.invalid`,
        passwordHash: 'disabled',
      },
    });
    userId = user.id;
    token = app.get(JwtService).sign({ sub: user.id, email: user.email });
  });

  after(async () => {
    try {
      if (ids.length)
        await prisma.certification.deleteMany({ where: { id: { in: ids } } });
      if (userId) await prisma.user.delete({ where: { id: userId } });
    } finally {
      await app?.close();
    }
  });

  it('requires admin authentication for every management route', async () => {
    for (const [path, method] of [
      ['', 'GET'],
      ['', 'POST'],
      ['/' + tag, 'GET'],
      ['/' + tag, 'PATCH'],
      ['/' + tag, 'DELETE'],
      ['/' + tag + '/restore', 'PATCH'],
      ['/deleted', 'GET'],
    ]) {
      assert.equal((await request(path, method, undefined, false)).status, 401);
    }
  });

  it('validates files, fields, UUIDs and missing records', async () => {
    // Missing file
    assert.equal((await request('', 'POST', form({}))).status, 400);

    // Invalid mime type
    assert.equal(
      (
        await request(
          '',
          'POST',
          form({}, { content: 'text', type: 'text/plain', name: 'bad.txt' }),
        )
      ).status,
      400,
    );

    // Disallowed DTO fields (including certificateImageUrl) and invalid status
    for (const fields of [
      { certificateImageUrl: 'https://example.com/cert.png' },
      { title: 'Legacy title' },
      { status: 'unknown' },
      { id: tag },
    ]) {
      assert.equal(
        (await request('', 'POST', form(fields, validFile()))).status,
        400,
      );
    }

    assert.equal(
      (await request('/' + tag, 'PATCH', { status: null })).status,
      400,
    );
    assert.equal((await request('/bad-id')).status, 400);
    assert.equal((await request('/' + tag)).status, 404);
    assert.equal(
      (await request('/' + tag, 'PATCH', form({ status: 'published' }))).status,
      404,
    );
  });

  it('rejects invalid pages on both admin lists', async () => {
    for (const path of ['', '/deleted']) {
      for (const page of ['0', '-1', '1.5', '2147483648']) {
        assert.equal((await request(path + '?page=' + page)).status, 400);
      }
    }
  });

  it('moves a published record to trash once and restores it once', async () => {
    const created = await request(
      '',
      'POST',
      form({ status: 'published' }, validFile('trash-test.png')),
    );
    assert.equal(created.status, 201);
    const {
      data: { id, certificateImageUrl },
    } = await created.json();
    ids.push(id);
    assert.ok(certificateImageUrl.includes('/certifications/'));

    const path = '/' + id;
    const restore = path + '/restore';
    const listIds = async (url: string, admin = true) => {
      const response = await request(url, 'GET', undefined, admin);
      assert.equal(response.status, 200);
      return (await response.json()).data.map((row: { id: string }) => row.id);
    };

    assert.equal((await request(restore, 'PATCH')).status, 400);
    const deletes = await Promise.all([
      request(path, 'DELETE'),
      request(path, 'DELETE'),
    ]);
    assert.deepEqual(deletes.map((r) => r.status).sort(), [200, 404]);
    assert.equal((await request(path)).status, 404);
    assert.equal(
      (await request(path, 'PATCH', form({ status: 'draft' }))).status,
      404,
    );
    assert.equal((await listIds('')).includes(id), false);
    assert.equal((await listIds('/public', false)).includes(id), false);
    for (const prefix of [
      '/deleted',
      '?onlyDeleted=true',
      '?includeDeleted=true',
    ]) {
      assert.equal((await listIds(prefix)).includes(id), true);
    }

    const restores = await Promise.all([
      request(restore, 'PATCH'),
      request(restore, 'PATCH'),
    ]);
    assert.deepEqual(restores.map((r) => r.status).sort(), [200, 400]);
    const restored = await (await request(path)).json();
    assert.equal(restored.data.deletedAt, null);
    assert.equal(restored.data.status, 'published');
    assert.equal(restored.data.certificateImageUrl, certificateImageUrl);
    assert.equal((await listIds('/public', false)).includes(id), true);
    assert.equal((await listIds('/deleted')).includes(id), false);

    for (const [uuid, expected] of [
      ['invalid', 400],
      [randomUUID(), 404],
    ] as const) {
      assert.equal((await request('/' + uuid, 'DELETE')).status, expected);
      assert.equal(
        (await request('/' + uuid + '/restore', 'PATCH')).status,
        expected,
      );
    }
  });

  it('persists defaults, replaces images on update, filters admin pages and exposes only published rows', async () => {
    const publicationIds: string[] = [];
    const publicIds = async (): Promise<string[]> => {
      const response = await request('/public', 'GET', undefined, false);
      assert.equal(response.status, 200);
      return (await response.json()).data
        .map((row: { id: string }) => row.id)
        .filter((id: string) => publicationIds.includes(id));
    };

    for (const name of ['cert-1.png', 'cert-2.png']) {
      const response = await request('', 'POST', form({}, validFile(name)));
      assert.equal(response.status, 201);
      const { data } = await response.json();
      ids.push(data.id);
      publicationIds.push(data.id);
      assert.equal(data.status, 'draft');
      assert.ok(data.certificateImageUrl.includes(name));
      assert.ok(Date.parse(data.createdAt));
      assert.ok(Date.parse(data.updatedAt));
    }

    assert.deepEqual(await publicIds(), []);

    for (const id of publicationIds) {
      assert.equal(
        (await request('/' + id, 'PATCH', form({ status: 'published' })))
          .status,
        200,
      );
    }
    assert.deepEqual(await publicIds(), publicationIds);

    const page = await request('?status=published&page=1&limit=1');
    assert.equal(page.status, 200);
    const result = await page.json();
    assert.equal(result.meta.page, 1);
    assert.equal(result.meta.limit, 1);
    assert.ok(result.meta.total >= 2);

    s3Commands.length = 0;
    const updatedRes = await request(
      '/' + publicationIds[0],
      'PATCH',
      form({ status: 'archived' }, validFile('cert-1-replaced.png')),
    );
    assert.equal(updatedRes.status, 200);
    assert.deepEqual(s3Commands, ['PutObjectCommand', 'DeleteObjectCommand']);

    const detail = await request('/' + publicationIds[0]);
    assert.equal(detail.status, 200);
    const { data } = await detail.json();
    assert.equal(data.status, 'archived');
    assert.ok(data.certificateImageUrl.includes('cert-1-replaced.png'));
    assert.deepEqual(await publicIds(), [publicationIds[1]]);
  });
});
