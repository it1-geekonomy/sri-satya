import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { AppModule } from '../../app.module';
import { ResponseTransformInterceptor } from '../../common/interceptors/response-transform.interceptor';
import { PrismaService } from '../../prisma/prisma.service';

describe('Certifications API', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let base: string;
  let token: string;
  const tag = randomUUID();
  const ids: string[] = [];
  let userId: string;

  async function request(
    path: string,
    method = 'GET',
    body?: object,
    admin = true,
  ) {
    return fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(admin ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  before(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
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

  it('validates fields, UUIDs and missing records', async () => {
    for (const body of [
      { title: ' ' },
      { title: 'x'.repeat(101) },
      { subTitle: 'x'.repeat(256) },
      { logoUrl: 'invalid' },
      { displayOrder: null },
      { displayOrder: 2147483648 },
      { status: 'unknown' },
      { id: tag },
    ]) {
      assert.equal(
        (await request('', 'POST', { title: tag, ...body })).status,
        400,
      );
    }
    for (const key of ['title', 'displayOrder', 'status']) {
      assert.equal(
        (await request('/' + tag, 'PATCH', { [key]: null })).status,
        400,
      );
    }
    assert.equal((await request('/bad-id')).status, 400);
    assert.equal((await request('/' + tag)).status, 404);
    assert.equal(
      (await request('/' + tag, 'PATCH', { title: tag })).status,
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
    const title = randomUUID();
    const created = await request('', 'POST', { title, status: 'published' });
    assert.equal(created.status, 201);
    const {
      data: { id },
    } = await created.json();
    ids.push(id);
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
      (await request(path, 'PATCH', { title: 'Edited' })).status,
      404,
    );
    assert.deepEqual(await listIds('?search=' + title), []);
    assert.equal((await listIds('/public', false)).includes(id), false);
    for (const prefix of [
      '/deleted?',
      '?onlyDeleted=true&',
      '?includeDeleted=true&',
    ]) {
      assert.deepEqual(await listIds(prefix + 'search=' + title), [id]);
    }
    const restores = await Promise.all([
      request(restore, 'PATCH'),
      request(restore, 'PATCH'),
    ]);
    assert.deepEqual(restores.map((r) => r.status).sort(), [200, 400]);
    const restored = await (await request(path)).json();
    assert.equal(restored.data.deletedAt, null);
    assert.equal(restored.data.status, 'published');
    assert.equal(restored.data.title, title);
    assert.equal((await listIds('/public', false)).includes(id), true);
    assert.deepEqual(await listIds('/deleted?search=' + title), []);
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

  it('persists defaults, filters admin pages and exposes only published rows in display order', async () => {
    const publicationIds: string[] = [];
    const publicIds = async (): Promise<string[]> => {
      const response = await request('/public', 'GET', undefined, false);
      assert.equal(response.status, 200);
      return (await response.json()).data
        .map((row: { id: string }) => row.id)
        .filter((id: string) => publicationIds.includes(id));
    };
    for (const displayOrder of [undefined, 2]) {
      const response = await request('', 'POST', {
        title: '  ' + tag + '  ',
        subTitle: tag,
        displayOrder,
      });
      assert.equal(response.status, 201);
      const { data } = await response.json();
      ids.push(data.id);
      publicationIds.push(data.id);
      assert.equal(data.title, tag);
      assert.equal(data.displayOrder, displayOrder ?? 1);
      assert.equal(data.status, 'draft');
      assert.equal(data.logoUrl, null);
      assert.equal(data.description, null);
      assert.ok(Date.parse(data.createdAt));
      assert.ok(Date.parse(data.updatedAt));
    }
    assert.deepEqual(await publicIds(), []);
    for (const id of publicationIds) {
      assert.equal(
        (
          await request('/' + id, 'PATCH', {
            status: 'published',
            logoUrl: 'https://example.com/logo.png',
          })
        ).status,
        200,
      );
    }
    assert.deepEqual(await publicIds(), publicationIds);
    const page = await request(
      '?status=published&search=' + tag.toUpperCase() + '&page=2&limit=1',
    );
    assert.equal(page.status, 200);
    const result = await page.json();
    assert.deepEqual(result.meta, {
      page: 2,
      limit: 1,
      total: 2,
      totalPages: 2,
    });
    assert.equal(result.data[0].id, publicationIds[1]);
    assert.equal(
      (
        await request('/' + publicationIds[0], 'PATCH', {
          status: 'archived',
          logoUrl: null,
        })
      ).status,
      200,
    );
    const detail = await request('/' + publicationIds[0]);
    assert.equal(detail.status, 200);
    const { data } = await detail.json();
    assert.equal(data.logoUrl, null);
    assert.equal(data.subTitle, tag);
    assert.deepEqual(await publicIds(), [publicationIds[1]]);
  });
});
