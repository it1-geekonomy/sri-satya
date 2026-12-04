import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { AppModule } from '../../app.module';
import { GlobalHttpExceptionFilter } from '../../common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '../../common/interceptors/response-transform.interceptor';
import { CdnService } from '../../common/storage/cdn.service';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@srisatya.org';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Admin@123';
const MISSING_UUID = '00000000-0000-4000-8000-000000000000';
const IMG = 'https://cdn.example.com/teams';
// Tag used to isolate this run's rows in search assertions.
const TAG = `spec-${Date.now()}`;

interface TeamRecord {
  id: string;
  fullName: string;
  designation: string;
  teamImageUrl: string;
  displayOrder: number;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

let app: INestApplication;
let baseUrl = '';
let accessToken = '';
let cdnBaseUrl = '';
const createdIds: string[] = [];
const s3Commands: string[] = [];

async function api<T = Record<string, unknown>>(
  path: string,
  options: RequestInit = {},
): Promise<{ status: number; body: T }> {
  const res = await fetch(`${baseUrl}${path}`, options);
  const body = (await res.json().catch(() => null)) as T;
  return { status: res.status, body };
}

const auth = (): Record<string, string> => ({
  Authorization: `Bearer ${accessToken}`,
});

function form(
  fields: Record<string, string | number> = {},
  file?: { content: BlobPart; type: string; name: string },
): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.append(k, String(v));
  if (file) {
    f.append('file', new Blob([file.content], { type: file.type }), file.name);
  }
  return f;
}

const validFields = (extra: Record<string, string | number> = {}) => ({
  fullName: `Member ${TAG}`,
  designation: 'Director',
  teamImageUrl: `${IMG}/m.webp`,
  ...extra,
});

async function createMember(fields: Record<string, string | number>) {
  const res = await api<{ data: TeamRecord }>('/teams', {
    method: 'POST',
    headers: auth(),
    body: form(fields),
  });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  createdIds.push(res.body.data.id);
  return res.body.data;
}

describe('Teams (Leadership) API', () => {
  let draftId = '';
  let archivedId = '';
  let pubAId = '';
  let pubBId = '';
  let uploadedId = '';
  let uploadedUrl = '';

  before(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    // WHY: keep CdnService's real validation but stub the S3 network call,
    // so upload/replace paths are exercised without touching the real bucket.
    const cdn = moduleRef.get(CdnService);
    (
      cdn as unknown as { client: { send: (c: object) => Promise<object> } }
    ).client.send = async (cmd: object) => {
      s3Commands.push(cmd.constructor.name);
      return {};
    };
    cdnBaseUrl = cdn.baseUrl;

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    app.useGlobalInterceptors(new ResponseTransformInterceptor());
    app.setGlobalPrefix('api');
    await app.listen(0, '127.0.0.1');
    baseUrl = `${await app.getUrl()}/api`;

    const { status, body } = await api<{
      data?: { accessToken?: string };
      accessToken?: string;
    }>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    });
    assert.ok(status === 200 || status === 201, JSON.stringify(body));
    accessToken = body?.data?.accessToken ?? body?.accessToken ?? '';
    assert.ok(accessToken, 'Expected accessToken from login response');
  });

  after(async () => {
    if (app) {
      // Hard-delete test rows so repeated runs leave the table clean.
      const { PrismaService } = await import('../../prisma/prisma.service');
      await app
        .get(PrismaService)
        .team.deleteMany({ where: { id: { in: createdIds } } });
      await app.close();
    }
  });

  describe('Authentication & Authorization', () => {
    test('GET /teams/public is accessible without auth', async () => {
      const { status, body } = await api<{ data: TeamRecord[] }>(
        '/teams/public',
      );
      assert.equal(status, 200);
      assert.ok(Array.isArray(body.data));
    });

    const protectedRoutes: [string, string][] = [
      ['GET', '/teams'],
      ['GET', '/teams/deleted'],
      ['POST', '/teams'],
      ['GET', `/teams/${MISSING_UUID}`],
      ['PATCH', `/teams/${MISSING_UUID}`],
      ['PATCH', `/teams/${MISSING_UUID}/restore`],
      ['DELETE', `/teams/${MISSING_UUID}`],
    ];

    for (const [method, path] of protectedRoutes) {
      test(`${method} ${path} rejects missing token (401)`, async () => {
        const { status } = await api(path, { method });
        assert.equal(status, 401);
      });

      test(`${method} ${path} rejects invalid token (401)`, async () => {
        const { status } = await api(path, {
          method,
          headers: { Authorization: 'Bearer invalid.jwt.token' },
        });
        assert.equal(status, 401);
      });
    }
  });

  describe('POST validation', () => {
    const cases: [string, Record<string, string | number>][] = [
      [
        'fullName missing',
        { designation: 'Director', teamImageUrl: `${IMG}/a.webp` },
      ],
      ['designation missing', { fullName: 'A', teamImageUrl: `${IMG}/a.webp` }],
      ['fullName empty', validFields({ fullName: '' })],
      ['fullName whitespace-only', validFields({ fullName: '   ' })],
      ['designation whitespace-only', validFields({ designation: '   ' })],
      ['fullName > 255 chars', validFields({ fullName: 'x'.repeat(256) })],
      [
        'designation > 255 chars',
        validFields({ designation: 'x'.repeat(256) }),
      ],
      ['teamImageUrl empty', validFields({ teamImageUrl: '' })],
      ['teamImageUrl whitespace-only', validFields({ teamImageUrl: '   ' })],
      ['displayOrder 0', validFields({ displayOrder: 0 })],
      ['displayOrder negative', validFields({ displayOrder: -3 })],
      ['displayOrder not integer', validFields({ displayOrder: 'abc' })],
      ['displayOrder decimal', validFields({ displayOrder: 1.5 })],
      ['invalid status', validFields({ status: 'live' })],
      ['non-whitelisted field', validFields({ unknownField: 'x' })],
    ];

    for (const [name, fields] of cases) {
      test(`returns 400 when ${name}`, async () => {
        const { status } = await api('/teams', {
          method: 'POST',
          headers: auth(),
          body: form(fields),
        });
        assert.equal(status, 400);
      });
    }

    test('returns 400 when neither file nor teamImageUrl given', async () => {
      const { status, body } = await api<{ message: unknown }>('/teams', {
        method: 'POST',
        headers: auth(),
        body: form({ fullName: 'A', designation: 'B' }),
      });
      assert.equal(status, 400);
      assert.match(JSON.stringify(body), /teamImageUrl/);
    });

    test('accepts fullName/designation of exactly 255 chars', async () => {
      const m = await createMember(
        validFields({
          fullName: 'n'.repeat(255),
          designation: 'd'.repeat(255),
        }),
      );
      assert.equal(m.fullName.length, 255);
      assert.equal(m.designation.length, 255);
    });
  });

  describe('File upload', () => {
    const base = { fullName: `Upload ${TAG}`, designation: 'CTO' };

    test('returns 400 for empty file', async () => {
      const { status } = await api('/teams', {
        method: 'POST',
        headers: auth(),
        body: form(base, {
          content: new Uint8Array(0),
          type: 'image/png',
          name: 'e.png',
        }),
      });
      assert.equal(status, 400);
    });

    test('returns 400 for disallowed MIME type', async () => {
      const { status } = await api('/teams', {
        method: 'POST',
        headers: auth(),
        body: form(base, { content: 'hi', type: 'text/plain', name: 'a.txt' }),
      });
      assert.equal(status, 400);
    });

    test('returns 400 for image > 5MB', async () => {
      const { status } = await api('/teams', {
        method: 'POST',
        headers: auth(),
        body: form(base, {
          content: new Uint8Array(5 * 1024 * 1024 + 1),
          type: 'image/png',
          name: 'big.png',
        }),
      });
      assert.equal(status, 400);
    });

    test('uploads valid image to CDN folder "teams" and stores its URL', async () => {
      s3Commands.length = 0;
      const { status, body } = await api<{ data: TeamRecord }>('/teams', {
        method: 'POST',
        headers: auth(),
        body: form(
          { ...base, teamImageUrl: `${IMG}/ignored.webp` },
          {
            content: new Uint8Array([1, 2, 3]),
            type: 'image/webp',
            name: 'Photo One.webp',
          },
        ),
      });
      assert.equal(status, 201, JSON.stringify(body));
      createdIds.push(body.data.id);
      uploadedId = body.data.id;
      uploadedUrl = body.data.teamImageUrl;
      // file wins over teamImageUrl
      assert.ok(uploadedUrl.startsWith(`${cdnBaseUrl}/teams/`), uploadedUrl);
      assert.match(uploadedUrl, /photo-one\.webp$/);
      assert.deepEqual(s3Commands, ['PutObjectCommand']);
    });

    test('PATCH with new file replaces image and deletes the old CDN object', async () => {
      s3Commands.length = 0;
      const { status, body } = await api<{ data: TeamRecord }>(
        `/teams/${uploadedId}`,
        {
          method: 'PATCH',
          headers: auth(),
          body: form(
            {},
            {
              content: new Uint8Array([4, 5]),
              type: 'image/png',
              name: 'new.png',
            },
          ),
        },
      );
      assert.equal(status, 200, JSON.stringify(body));
      assert.notEqual(body.data.teamImageUrl, uploadedUrl);
      assert.match(body.data.teamImageUrl, /new\.png$/);
      assert.equal(body.data.fullName, base.fullName);
      assert.deepEqual(s3Commands, ['PutObjectCommand', 'DeleteObjectCommand']);
    });

    test('PATCH with invalid file returns 400 and leaves record unchanged', async () => {
      const before = await api<{ data: TeamRecord }>(`/teams/${uploadedId}`, {
        headers: auth(),
      });
      const { status } = await api(`/teams/${uploadedId}`, {
        method: 'PATCH',
        headers: auth(),
        body: form(
          {},
          { content: 'x', type: 'application/pdf', name: 'a.pdf' },
        ),
      });
      assert.equal(status, 400);
      const afterRes = await api<{ data: TeamRecord }>(`/teams/${uploadedId}`, {
        headers: auth(),
      });
      assert.equal(
        afterRes.body.data.teamImageUrl,
        before.body.data.teamImageUrl,
      );
    });
  });

  describe('UUID & not-found handling', () => {
    const routes: [string, string][] = [
      ['GET', ''],
      ['PATCH', ''],
      ['DELETE', ''],
      ['PATCH', '/restore'],
    ];
    for (const [method, suffix] of routes) {
      test(`${method} /teams/:id${suffix} returns 400 for invalid UUID`, async () => {
        const { status } = await api(`/teams/not-a-uuid${suffix}`, {
          method,
          headers: auth(),
          body:
            method === 'PATCH' && !suffix
              ? form({ displayOrder: 2 })
              : undefined,
        });
        assert.equal(status, 400);
      });
      test(`${method} /teams/:id${suffix} returns 404 for unknown UUID`, async () => {
        const { status } = await api(`/teams/${MISSING_UUID}${suffix}`, {
          method,
          headers: auth(),
          body:
            method === 'PATCH' && !suffix
              ? form({ displayOrder: 2 })
              : undefined,
        });
        assert.equal(status, 404);
      });
    }
  });

  describe('Create, list, public visibility', () => {
    test('POST applies defaults (displayOrder=1, status=draft) and trims strings', async () => {
      const m = await createMember({
        fullName: `  Draft ${TAG}  `,
        designation: '  Treasurer  ',
        teamImageUrl: `  ${IMG}/draft.webp  `,
      });
      draftId = m.id;
      assert.equal(m.fullName, `Draft ${TAG}`);
      assert.equal(m.designation, 'Treasurer');
      assert.equal(m.teamImageUrl, `${IMG}/draft.webp`);
      assert.equal(m.displayOrder, 1);
      assert.equal(m.status, 'draft');
      assert.equal(m.deletedAt, null);
      assert.ok(m.createdAt && m.updatedAt);
    });

    test('POST accepts archived status', async () => {
      const m = await createMember(validFields({ status: 'archived' }));
      archivedId = m.id;
      assert.equal(m.status, 'archived');
    });

    test('POST creates published members with explicit displayOrder', async () => {
      const a = await createMember(
        validFields({
          fullName: `PubA ${TAG}`,
          designation: 'Secretary',
          displayOrder: 5,
          status: 'published',
        }),
      );
      const b = await createMember(
        validFields({
          fullName: `PubB ${TAG}`,
          designation: 'Chairman',
          displayOrder: 2,
          status: 'published',
        }),
      );
      pubAId = a.id;
      pubBId = b.id;
      assert.equal(a.displayOrder, 5);
      assert.equal(b.status, 'published');
    });

    test('GET /teams/public returns only published, ordered by displayOrder asc', async () => {
      const { status, body } = await api<{ data: TeamRecord[] }>(
        '/teams/public',
      );
      assert.equal(status, 200);
      assert.ok(
        body.data.every(
          (m) => m.status === 'published' && m.deletedAt === null,
        ),
      );
      const ids = body.data.map((m) => m.id);
      assert.ok(!ids.includes(draftId));
      assert.ok(!ids.includes(archivedId));
      assert.ok(
        ids.indexOf(pubBId) > -1 && ids.indexOf(pubBId) < ids.indexOf(pubAId),
      );
      const orders = body.data.map((m) => m.displayOrder);
      assert.deepEqual(
        orders,
        [...orders].sort((x, y) => x - y),
      );
    });

    test('GET /teams returns paginated envelope', async () => {
      const { status, body } = await api<{
        statusCode: number;
        data: TeamRecord[];
        meta: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>('/teams?page=1&limit=2', { headers: auth() });
      assert.equal(status, 200);
      assert.equal(body.statusCode, 200);
      assert.equal(body.data.length, 2);
      assert.equal(body.meta.page, 1);
      assert.equal(body.meta.limit, 2);
      assert.ok(body.meta.total >= 4);
      assert.equal(body.meta.totalPages, Math.ceil(body.meta.total / 2));
    });

    test('GET /teams page 2 returns different rows than page 1', async () => {
      const p1 = await api<{ data: TeamRecord[] }>('/teams?page=1&limit=2', {
        headers: auth(),
      });
      const p2 = await api<{ data: TeamRecord[] }>('/teams?page=2&limit=2', {
        headers: auth(),
      });
      const overlap = p2.body.data.filter((m) =>
        p1.body.data.some((x) => x.id === m.id),
      );
      assert.equal(overlap.length, 0);
    });

    test('GET /teams filters by status', async () => {
      for (const s of ['published', 'draft', 'archived']) {
        const { status, body } = await api<{ data: TeamRecord[] }>(
          `/teams?status=${s}&limit=100`,
          { headers: auth() },
        );
        assert.equal(status, 200);
        assert.ok(body.data.length > 0);
        assert.ok(body.data.every((m) => m.status === s));
      }
    });

    test('GET /teams search matches fullName case-insensitively', async () => {
      const { body } = await api<{ data: TeamRecord[] }>(
        `/teams?search=${encodeURIComponent(`puba ${TAG}`.toUpperCase())}`,
        { headers: auth() },
      );
      assert.deepEqual(
        body.data.map((m) => m.id),
        [pubAId],
      );
    });

    test('GET /teams search matches designation', async () => {
      const { body } = await api<{ data: TeamRecord[] }>(
        '/teams?search=chairman&limit=100',
        { headers: auth() },
      );
      assert.ok(body.data.some((m) => m.id === pubBId));
      assert.ok(
        body.data.every(
          (m) =>
            /chairman/i.test(m.designation) || /chairman/i.test(m.fullName),
        ),
      );
    });

    test('GET /teams search with no match returns empty list', async () => {
      const { status, body } = await api<{
        data: TeamRecord[];
        meta: { total: number; totalPages: number };
      }>(`/teams?search=zz-no-such-${TAG}`, { headers: auth() });
      assert.equal(status, 200);
      assert.equal(body.data.length, 0);
      assert.equal(body.meta.total, 0);
      assert.equal(body.meta.totalPages, 1);
    });

    test('GET /teams rejects invalid query params', async () => {
      for (const q of [
        'page=0',
        'limit=0',
        'limit=101',
        'status=invalid',
        'page=abc',
        'foo=bar',
      ]) {
        const { status } = await api(`/teams?${q}`, { headers: auth() });
        assert.equal(status, 400, q);
      }
    });

    test('GET /teams/deleted rejects invalid pagination params', async () => {
      for (const q of ['page=0', 'limit=101']) {
        const { status } = await api(`/teams/deleted?${q}`, {
          headers: auth(),
        });
        assert.equal(status, 400, q);
      }
    });

    test('GET /teams/:id returns member details', async () => {
      const { status, body } = await api<{ data: TeamRecord }>(
        `/teams/${pubAId}`,
        {
          headers: auth(),
        },
      );
      assert.equal(status, 200);
      assert.equal(body.data.id, pubAId);
      assert.equal(body.data.designation, 'Secretary');
      assert.equal(body.data.displayOrder, 5);
    });
  });

  describe('PATCH /teams/:id partial updates', () => {
    const bad: [string, Record<string, string | number>][] = [
      ['displayOrder 0', { displayOrder: 0 }],
      ['displayOrder not integer', { displayOrder: 'abc' }],
      ['invalid status', { status: 'nope' }],
      ['empty fullName', { fullName: '' }],
      ['whitespace designation', { designation: '  ' }],
      ['fullName > 255', { fullName: 'x'.repeat(256) }],
      ['empty teamImageUrl', { teamImageUrl: '' }],
      ['non-whitelisted field', { extra: 'x' }],
    ];
    for (const [name, fields] of bad) {
      test(`returns 400 for ${name}`, async () => {
        const { status } = await api(`/teams/${pubAId}`, {
          method: 'PATCH',
          headers: auth(),
          body: form(fields),
        });
        assert.equal(status, 400);
      });
    }

    test('empty PATCH body returns 200 and changes nothing', async () => {
      const before = await api<{ data: TeamRecord }>(`/teams/${pubAId}`, {
        headers: auth(),
      });
      const { status, body } = await api<{ data: TeamRecord }>(
        `/teams/${pubAId}`,
        {
          method: 'PATCH',
          headers: auth(),
          body: form({}),
        },
      );
      assert.equal(status, 200);
      const { updatedAt: _a, ...rest } = body.data;
      const { updatedAt: _b, ...prev } = before.body.data;
      assert.deepEqual(rest, prev);
    });

    test('updating fullName + designation trims and preserves other fields', async () => {
      const { status, body } = await api<{ data: TeamRecord }>(
        `/teams/${pubAId}`,
        {
          method: 'PATCH',
          headers: auth(),
          body: form({
            fullName: `  Renamed ${TAG} `,
            designation: ' Vice President ',
          }),
        },
      );
      assert.equal(status, 200);
      assert.equal(body.data.fullName, `Renamed ${TAG}`);
      assert.equal(body.data.designation, 'Vice President');
      assert.equal(body.data.displayOrder, 5);
      assert.equal(body.data.status, 'published');
      assert.equal(body.data.teamImageUrl, `${IMG}/m.webp`);
    });

    test('updating only displayOrder preserves the rest and bumps updatedAt', async () => {
      const before = await api<{ data: TeamRecord }>(`/teams/${pubAId}`, {
        headers: auth(),
      });
      const { body } = await api<{ data: TeamRecord }>(`/teams/${pubAId}`, {
        method: 'PATCH',
        headers: auth(),
        body: form({ displayOrder: 1 }),
      });
      assert.equal(body.data.displayOrder, 1);
      assert.equal(body.data.fullName, `Renamed ${TAG}`);
      assert.ok(
        new Date(body.data.updatedAt) > new Date(before.body.data.updatedAt),
      );
    });

    test('updating only status to draft removes member from public list', async () => {
      const { body } = await api<{ data: TeamRecord }>(`/teams/${pubAId}`, {
        method: 'PATCH',
        headers: auth(),
        body: form({ status: 'draft' }),
      });
      assert.equal(body.data.status, 'draft');
      const pub = await api<{ data: TeamRecord[] }>('/teams/public');
      assert.ok(!pub.body.data.some((m) => m.id === pubAId));
    });

    test('updating only teamImageUrl (no file) trims it and does not touch CDN', async () => {
      s3Commands.length = 0;
      const { body } = await api<{ data: TeamRecord }>(`/teams/${pubAId}`, {
        method: 'PATCH',
        headers: auth(),
        body: form({ teamImageUrl: `  ${IMG}/updated.webp  ` }),
      });
      assert.equal(body.data.teamImageUrl, `${IMG}/updated.webp`);
      assert.equal(body.data.status, 'draft');
      assert.deepEqual(s3Commands, []);
    });
  });

  describe('Soft delete & restore lifecycle', () => {
    test('restore returns 404 when member is not deleted', async () => {
      const { status } = await api(`/teams/${pubBId}/restore`, {
        method: 'PATCH',
        headers: auth(),
      });
      assert.equal(status, 404);
    });

    test('DELETE soft-deletes and hides member from public & default list', async () => {
      const del = await api<{ statusCode: number }>(`/teams/${pubBId}`, {
        method: 'DELETE',
        headers: auth(),
      });
      assert.equal(del.status, 200);
      assert.equal(del.body.statusCode, 200);

      const pub = await api<{ data: TeamRecord[] }>('/teams/public');
      assert.ok(!pub.body.data.some((m) => m.id === pubBId));
      const list = await api<{ data: TeamRecord[] }>('/teams?limit=100', {
        headers: auth(),
      });
      assert.ok(!list.body.data.some((m) => m.id === pubBId));
    });

    test('GET, PATCH, DELETE on soft-deleted member return 404', async () => {
      assert.equal(
        (await api(`/teams/${pubBId}`, { headers: auth() })).status,
        404,
      );
      assert.equal(
        (
          await api(`/teams/${pubBId}`, {
            method: 'PATCH',
            headers: auth(),
            body: form({ displayOrder: 3 }),
          })
        ).status,
        404,
      );
      assert.equal(
        (await api(`/teams/${pubBId}`, { method: 'DELETE', headers: auth() }))
          .status,
        404,
      );
    });

    test('?includeDeleted=true includes the soft-deleted member', async () => {
      const { body } = await api<{ data: TeamRecord[] }>(
        '/teams?includeDeleted=true&limit=100',
        {
          headers: auth(),
        },
      );
      assert.ok(body.data.some((m) => m.id === pubBId));
    });

    test('?onlyDeleted=true returns only soft-deleted members', async () => {
      const { body } = await api<{ data: TeamRecord[] }>(
        '/teams?onlyDeleted=true&limit=100',
        {
          headers: auth(),
        },
      );
      assert.ok(body.data.length > 0);
      assert.ok(body.data.every((m) => m.deletedAt !== null));
      assert.ok(body.data.some((m) => m.id === pubBId));
    });

    test('GET /teams/deleted lists the soft-deleted member with meta', async () => {
      const { status, body } = await api<{
        data: TeamRecord[];
        meta: { total: number };
      }>('/teams/deleted?limit=100', { headers: auth() });
      assert.equal(status, 200);
      assert.ok(body.data.every((m) => m.deletedAt !== null));
      assert.ok(body.data.some((m) => m.id === pubBId));
      assert.ok(body.meta.total >= 1);
    });

    test('restore brings member back to active list and public', async () => {
      const r = await api<{ data: TeamRecord }>(`/teams/${pubBId}/restore`, {
        method: 'PATCH',
        headers: auth(),
      });
      assert.equal(r.status, 200);
      assert.equal(r.body.data.deletedAt, null);
      assert.equal(r.body.data.status, 'published');

      const pub = await api<{ data: TeamRecord[] }>('/teams/public');
      assert.ok(pub.body.data.some((m) => m.id === pubBId));
      const del = await api<{ data: TeamRecord[] }>(
        '/teams/deleted?limit=100',
        { headers: auth() },
      );
      assert.ok(!del.body.data.some((m) => m.id === pubBId));
    });

    test('restoring twice returns 404', async () => {
      const { status } = await api(`/teams/${pubBId}/restore`, {
        method: 'PATCH',
        headers: auth(),
      });
      assert.equal(status, 404);
    });
  });
});
