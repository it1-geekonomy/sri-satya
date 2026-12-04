import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { AppModule } from '../../app.module';
import { GlobalHttpExceptionFilter } from '../../common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '../../common/interceptors/response-transform.interceptor';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@srisatya.org';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Admin@123';
const MISSING_UUID = '00000000-0000-4000-8000-000000000000';
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

interface BannerRecord {
  id: string;
  bannerImageUrl: string;
  displayOrder: number;
  status: 'draft' | 'published' | 'archived';
  deletedAt: string | null;
}

interface ApiResponse<T = unknown> {
  status: number;
  body: T;
}

let app: INestApplication;
let baseUrl = '';
let accessToken = '';
const createdIds: string[] = [];

async function apiRequest<T = Record<string, unknown>>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T | null>> {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = (await response.json().catch(() => null)) as T | null;
  return { status: response.status, body };
}

function authHeaders(
  extra: Record<string, string> = {},
): Record<string, string> {
  return {
    Authorization: `Bearer ${accessToken}`,
    ...extra,
  };
}

function bannerForm(
  fields: Record<string, string | number> = {},
  filePart?: { content: BlobPart; type: string; name: string },
): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    form.append(key, String(value));
  }
  if (filePart) {
    form.append(
      'file',
      new Blob([filePart.content], { type: filePart.type }),
      filePart.name,
    );
  }
  return form;
}

function validImagePart(name = 'banner.png') {
  return { content: TINY_PNG, type: 'image/png', name };
}

describe('Home Banners API', () => {
  let draftBannerId = '';
  let archivedBannerId = '';
  let publishedBannerAId = '';
  let publishedBannerBId = '';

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
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    app.useGlobalInterceptors(new ResponseTransformInterceptor());
    app.setGlobalPrefix('api');

    await app.listen(0, '127.0.0.1');
    baseUrl = `${await app.getUrl()}/api`;

    const { status, body } = await apiRequest<{
      data?: { accessToken?: string };
      accessToken?: string;
    }>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      }),
    });

    assert.ok(
      status === 200 || status === 201,
      `Admin login failed: ${JSON.stringify(body)}`,
    );
    accessToken = body?.data?.accessToken ?? body?.accessToken ?? '';
    assert.ok(accessToken, 'Expected accessToken from login response');
  });

  after(async () => {
    if (accessToken) {
      for (const id of createdIds) {
        await apiRequest(`/home-banners/${id}`, {
          method: 'DELETE',
          headers: authHeaders(),
        });
      }
    }
    if (app) {
      await app.close();
    }
  });

  describe('Authentication & Authorization', () => {
    test('GET /api/home-banners/public is accessible without auth', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord[] }>(
        '/home-banners/public',
      );
      assert.equal(status, 200);
      assert.ok(Array.isArray(body?.data));
    });

    test('GET /api/home-banners rejects unauthenticated request (401)', async () => {
      const { status } = await apiRequest('/home-banners');
      assert.equal(status, 401);
    });

    test('GET /api/home-banners rejects invalid bearer token (401)', async () => {
      const { status } = await apiRequest('/home-banners', {
        headers: { Authorization: 'Bearer invalid.jwt.token' },
      });
      assert.equal(status, 401);
    });

    test('POST /api/home-banners rejects unauthenticated request (401)', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        body: bannerForm({}, validImagePart()),
      });
      assert.equal(status, 401);
    });

    test('POST /api/home-banners rejects invalid bearer token (401)', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: { Authorization: 'Bearer invalid.jwt.token' },
        body: bannerForm({}, validImagePart()),
      });
      assert.equal(status, 401);
    });

    test('GET /api/home-banners/deleted rejects unauthenticated request (401)', async () => {
      const { status } = await apiRequest('/home-banners/deleted');
      assert.equal(status, 401);
    });

    test('GET /api/home-banners/:id rejects unauthenticated request (401)', async () => {
      const { status } = await apiRequest(`/home-banners/${MISSING_UUID}`);
      assert.equal(status, 401);
    });

    test('PATCH /api/home-banners/:id rejects unauthenticated request (401)', async () => {
      const { status } = await apiRequest(`/home-banners/${MISSING_UUID}`, {
        method: 'PATCH',
        body: bannerForm({ displayOrder: 2 }),
      });
      assert.equal(status, 401);
    });

    test('PATCH /api/home-banners/:id/restore rejects unauthenticated request (401)', async () => {
      const { status } = await apiRequest(
        `/home-banners/${MISSING_UUID}/restore`,
        { method: 'PATCH' },
      );
      assert.equal(status, 401);
    });

    test('DELETE /api/home-banners/:id rejects unauthenticated request (401)', async () => {
      const { status } = await apiRequest(`/home-banners/${MISSING_UUID}`, {
        method: 'DELETE',
      });
      assert.equal(status, 401);
    });
  });

  describe('POST Validation & File Upload Checks', () => {
    test('POST returns 400 when file is missing', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm({ displayOrder: 1 }),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 when bannerImageUrl is passed (not allowed in DTO)', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm(
          { bannerImageUrl: 'https://cdn.example.com/home-banners/a.webp' },
          validImagePart(),
        ),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 when displayOrder < 1', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm({ displayOrder: 0 }, validImagePart()),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 when displayOrder is not an integer', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm({ displayOrder: 'abc' }, validImagePart()),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 for invalid status enum', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm({ status: 'invalid' }, validImagePart()),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 for non-whitelisted fields', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm({ unknownField: 'nope' }, validImagePart()),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 when uploaded file is empty (0 bytes)', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm(
          {},
          { content: new Uint8Array(0), type: 'image/png', name: 'empty.png' },
        ),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 when uploaded file has disallowed MIME type', async () => {
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm(
          {},
          { content: 'hello world', type: 'text/plain', name: 'note.txt' },
        ),
      });
      assert.equal(status, 400);
    });

    test('POST returns 400 when uploaded image exceeds 5MB limit', async () => {
      const oversized = new Uint8Array(5 * 1024 * 1024 + 1);
      const { status } = await apiRequest('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm(
          {},
          { content: oversized, type: 'image/png', name: 'big.png' },
        ),
      });
      assert.equal(status, 400);
    });
  });

  describe('UUID & Not-Found Error Handling', () => {
    test('GET /api/home-banners/:id returns 400 for invalid UUID', async () => {
      const { status } = await apiRequest('/home-banners/not-a-uuid', {
        headers: authHeaders(),
      });
      assert.equal(status, 400);
    });

    test('PATCH /api/home-banners/:id returns 400 for invalid UUID', async () => {
      const { status } = await apiRequest('/home-banners/not-a-uuid', {
        method: 'PATCH',
        headers: authHeaders(),
        body: bannerForm({ displayOrder: 2 }),
      });
      assert.equal(status, 400);
    });

    test('DELETE /api/home-banners/:id returns 400 for invalid UUID', async () => {
      const { status } = await apiRequest('/home-banners/not-a-uuid', {
        method: 'DELETE',
        headers: authHeaders(),
      });
      assert.equal(status, 400);
    });

    test('PATCH /api/home-banners/:id/restore returns 400 for invalid UUID', async () => {
      const { status } = await apiRequest('/home-banners/not-a-uuid/restore', {
        method: 'PATCH',
        headers: authHeaders(),
      });
      assert.equal(status, 400);
    });

    test('GET /api/home-banners/:id returns 404 for unknown UUID', async () => {
      const { status } = await apiRequest(`/home-banners/${MISSING_UUID}`, {
        headers: authHeaders(),
      });
      assert.equal(status, 404);
    });

    test('PATCH /api/home-banners/:id returns 404 for unknown UUID', async () => {
      const { status } = await apiRequest(`/home-banners/${MISSING_UUID}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: bannerForm({ displayOrder: 2 }),
      });
      assert.equal(status, 404);
    });

    test('DELETE /api/home-banners/:id returns 404 for unknown UUID', async () => {
      const { status } = await apiRequest(`/home-banners/${MISSING_UUID}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      assert.equal(status, 404);
    });

    test('PATCH /api/home-banners/:id/restore returns 404 for unknown UUID', async () => {
      const { status } = await apiRequest(
        `/home-banners/${MISSING_UUID}/restore`,
        {
          method: 'PATCH',
          headers: authHeaders(),
        },
      );
      assert.equal(status, 404);
    });
  });

  describe('Create, Public Visibility & Query Validation', () => {
    test('POST uploads image to CDN and defaults displayOrder=1 and status=draft', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord }>(
        '/home-banners',
        {
          method: 'POST',
          headers: authHeaders(),
          body: bannerForm({}, validImagePart('draft.png')),
        },
      );

      assert.equal(status, 201);
      assert.ok(body?.data?.id);
      assert.ok(body.data.bannerImageUrl.includes('/home-banners/'));
      assert.equal(body.data.displayOrder, 1);
      assert.equal(body.data.status, 'draft');
      draftBannerId = body.data.id;
      createdIds.push(draftBannerId);
    });

    test('POST accepts archived status', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord }>(
        '/home-banners',
        {
          method: 'POST',
          headers: authHeaders(),
          body: bannerForm(
            { status: 'archived' },
            validImagePart('archived.png'),
          ),
        },
      );

      assert.equal(status, 201);
      assert.equal(body?.data.status, 'archived');
      archivedBannerId = body!.data.id;
      createdIds.push(archivedBannerId);
    });

    test('POST creates published banners with explicit displayOrder', async () => {
      const first = await apiRequest<{ data: BannerRecord }>('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm(
          { displayOrder: 5, status: 'published' },
          validImagePart('pub-a.png'),
        ),
      });
      assert.equal(first.status, 201);
      publishedBannerAId = first.body!.data.id;
      createdIds.push(publishedBannerAId);

      const second = await apiRequest<{ data: BannerRecord }>('/home-banners', {
        method: 'POST',
        headers: authHeaders(),
        body: bannerForm(
          { displayOrder: 2, status: 'published' },
          validImagePart('pub-b.png'),
        ),
      });
      assert.equal(second.status, 201);
      publishedBannerBId = second.body!.data.id;
      createdIds.push(publishedBannerBId);
    });

    test('GET /api/home-banners/public excludes draft & archived and sorts by displayOrder asc', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord[] }>(
        '/home-banners/public',
      );
      assert.equal(status, 200);

      const ids = body!.data.map((b) => b.id);
      assert.equal(ids.includes(draftBannerId), false);
      assert.equal(ids.includes(archivedBannerId), false);
      assert.ok(ids.includes(publishedBannerAId));
      assert.ok(ids.includes(publishedBannerBId));

      const indexB = ids.indexOf(publishedBannerBId);
      const indexA = ids.indexOf(publishedBannerAId);
      assert.ok(
        indexB < indexA,
        'Expected displayOrder=2 banner before displayOrder=5 banner',
      );
    });

    test('GET /api/home-banners supports status filtering (published, draft, archived)', async () => {
      for (const expectedStatus of ['published', 'draft', 'archived']) {
        const { status, body } = await apiRequest<{ data: BannerRecord[] }>(
          `/home-banners?status=${expectedStatus}`,
          { headers: authHeaders() },
        );
        assert.equal(status, 200);
        assert.ok(body!.data.every((b) => b.status === expectedStatus));
      }
    });

    test('GET /api/home-banners supports pagination (page & limit)', async () => {
      const { status, body } = await apiRequest<{
        data: BannerRecord[];
        meta: { page: number; limit: number; total: number };
      }>('/home-banners?page=1&limit=1', { headers: authHeaders() });

      assert.equal(status, 200);
      assert.equal(body!.data.length, 1);
      assert.equal(body!.meta.page, 1);
      assert.equal(body!.meta.limit, 1);
      assert.ok(body!.meta.total >= 4);
    });

    test('GET /api/home-banners rejects invalid query params (page < 1, limit > 100, invalid status, search)', async () => {
      const badPage = await apiRequest('/home-banners?page=0', {
        headers: authHeaders(),
      });
      assert.equal(badPage.status, 400);

      const badLimitLow = await apiRequest('/home-banners?limit=0', {
        headers: authHeaders(),
      });
      assert.equal(badLimitLow.status, 400);

      const badLimitHigh = await apiRequest('/home-banners?limit=101', {
        headers: authHeaders(),
      });
      assert.equal(badLimitHigh.status, 400);

      const badStatus = await apiRequest('/home-banners?status=invalid', {
        headers: authHeaders(),
      });
      assert.equal(badStatus.status, 400);

      const badSearch = await apiRequest('/home-banners?search=hero', {
        headers: authHeaders(),
      });
      assert.equal(badSearch.status, 400);
    });

    test('GET /api/home-banners/deleted rejects invalid pagination & search params', async () => {
      const badPage = await apiRequest('/home-banners/deleted?page=0', {
        headers: authHeaders(),
      });
      assert.equal(badPage.status, 400);

      const badLimit = await apiRequest('/home-banners/deleted?limit=101', {
        headers: authHeaders(),
      });
      assert.equal(badLimit.status, 400);

      const badSearch = await apiRequest('/home-banners/deleted?search=hero', {
        headers: authHeaders(),
      });
      assert.equal(badSearch.status, 400);

      const badIncludeDeleted = await apiRequest(
        '/home-banners/deleted?includeDeleted=true',
        { headers: authHeaders() },
      );
      assert.equal(badIncludeDeleted.status, 400);

      const badOnlyDeleted = await apiRequest(
        '/home-banners/deleted?onlyDeleted=true',
        { headers: authHeaders() },
      );
      assert.equal(badOnlyDeleted.status, 400);
    });

    test('GET /api/home-banners/:id returns banner details', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord }>(
        `/home-banners/${publishedBannerAId}`,
        { headers: authHeaders() },
      );

      assert.equal(status, 200);
      assert.equal(body!.data.id, publishedBannerAId);
      assert.equal(body!.data.displayOrder, 5);
    });
  });

  describe('Partial Updates (PATCH /api/home-banners/:id)', () => {
    test('PATCH with displayOrder < 1 returns 400', async () => {
      const { status } = await apiRequest(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({ displayOrder: 0 }),
        },
      );
      assert.equal(status, 400);
    });

    test('PATCH with non-integer displayOrder returns 400', async () => {
      const { status } = await apiRequest(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({ displayOrder: 'abc' }),
        },
      );
      assert.equal(status, 400);
    });

    test('PATCH with invalid status returns 400', async () => {
      const { status } = await apiRequest(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({ status: 'invalid' }),
        },
      );
      assert.equal(status, 400);
    });

    test('PATCH with bannerImageUrl returns 400 (not allowed in DTO)', async () => {
      const { status } = await apiRequest(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({
            bannerImageUrl: 'https://cdn.example.com/home-banners/a.webp',
          }),
        },
      );
      assert.equal(status, 400);
    });

    test('PATCH with non-whitelisted field returns 400', async () => {
      const { status } = await apiRequest(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({ extraField: 'nope' }),
        },
      );
      assert.equal(status, 400);
    });

    test('PATCH with disallowed file MIME type returns 400', async () => {
      const { status } = await apiRequest(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm(
            {},
            { content: 'hello', type: 'text/plain', name: 'bad.txt' },
          ),
        },
      );
      assert.equal(status, 400);
    });

    test('PATCH updating only displayOrder preserves status and bannerImageUrl', async () => {
      const beforeGet = await apiRequest<{ data: BannerRecord }>(
        `/home-banners/${publishedBannerAId}`,
        { headers: authHeaders() },
      );
      const originalUrl = beforeGet.body!.data.bannerImageUrl;

      const { status, body } = await apiRequest<{ data: BannerRecord }>(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({ displayOrder: 1 }),
        },
      );

      assert.equal(status, 200);
      assert.equal(body!.data.displayOrder, 1);
      assert.equal(body!.data.status, 'published');
      assert.equal(body!.data.bannerImageUrl, originalUrl);
    });

    test('PATCH updating only status preserves displayOrder', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord }>(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({ status: 'draft' }),
        },
      );

      assert.equal(status, 200);
      assert.equal(body!.data.status, 'draft');
      assert.equal(body!.data.displayOrder, 1);
    });

    test('PATCH uploading new file replaces CDN image and preserves displayOrder and status', async () => {
      const beforeGet = await apiRequest<{ data: BannerRecord }>(
        `/home-banners/${publishedBannerAId}`,
        { headers: authHeaders() },
      );
      const previousUrl = beforeGet.body!.data.bannerImageUrl;

      const { status, body } = await apiRequest<{ data: BannerRecord }>(
        `/home-banners/${publishedBannerAId}`,
        {
          method: 'PATCH',
          headers: authHeaders(),
          body: bannerForm({}, validImagePart('replaced.png')),
        },
      );

      assert.equal(status, 200);
      assert.notEqual(body!.data.bannerImageUrl, previousUrl);
      assert.ok(body!.data.bannerImageUrl.includes('/home-banners/'));
      assert.equal(body!.data.displayOrder, 1);
      assert.equal(body!.data.status, 'draft');
    });
  });

  describe('Soft Delete & Restore Lifecycle', () => {
    test('PATCH /api/home-banners/:id/restore returns 404 when banner is not deleted', async () => {
      const { status } = await apiRequest(
        `/home-banners/${publishedBannerBId}/restore`,
        {
          method: 'PATCH',
          headers: authHeaders(),
        },
      );
      assert.equal(status, 404);
    });

    test('DELETE /api/home-banners/:id soft-deletes banner and hides it from public & default list', async () => {
      const del = await apiRequest(`/home-banners/${publishedBannerBId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      assert.equal(del.status, 200);

      const pub = await apiRequest<{ data: BannerRecord[] }>(
        '/home-banners/public',
      );
      assert.equal(
        pub.body!.data.some((b) => b.id === publishedBannerBId),
        false,
      );

      const list = await apiRequest<{ data: BannerRecord[] }>('/home-banners', {
        headers: authHeaders(),
      });
      assert.equal(
        list.body!.data.some((b) => b.id === publishedBannerBId),
        false,
      );
    });

    test('GET, PATCH, and DELETE on a soft-deleted banner return 404', async () => {
      const getRes = await apiRequest(`/home-banners/${publishedBannerBId}`, {
        headers: authHeaders(),
      });
      assert.equal(getRes.status, 404);

      const patchRes = await apiRequest(`/home-banners/${publishedBannerBId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: bannerForm({ displayOrder: 3 }),
      });
      assert.equal(patchRes.status, 404);

      const delRes = await apiRequest(`/home-banners/${publishedBannerBId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      assert.equal(delRes.status, 404);
    });

    test('GET /api/home-banners?includeDeleted=true includes soft-deleted banner', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord[] }>(
        '/home-banners?includeDeleted=true&limit=100',
        { headers: authHeaders() },
      );
      assert.equal(status, 200);
      assert.ok(body!.data.some((b) => b.id === publishedBannerBId));
    });

    test('GET /api/home-banners?onlyDeleted=true returns only soft-deleted banners', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord[] }>(
        '/home-banners?onlyDeleted=true&limit=100',
        { headers: authHeaders() },
      );
      assert.equal(status, 200);
      assert.ok(body!.data.every((b) => b.deletedAt !== null));
      assert.ok(body!.data.some((b) => b.id === publishedBannerBId));
    });

    test('GET /api/home-banners/deleted lists soft-deleted banner', async () => {
      const { status, body } = await apiRequest<{ data: BannerRecord[] }>(
        '/home-banners/deleted?limit=100',
        { headers: authHeaders() },
      );
      assert.equal(status, 200);
      assert.ok(body!.data.some((b) => b.id === publishedBannerBId));
    });

    test('PATCH /api/home-banners/:id/restore restores banner back to active & public', async () => {
      const restored = await apiRequest<{ data: BannerRecord }>(
        `/home-banners/${publishedBannerBId}/restore`,
        {
          method: 'PATCH',
          headers: authHeaders(),
        },
      );
      assert.equal(restored.status, 200);
      assert.equal(restored.body!.data.deletedAt, null);

      const pub = await apiRequest<{ data: BannerRecord[] }>(
        '/home-banners/public',
      );
      assert.ok(pub.body!.data.some((b) => b.id === publishedBannerBId));
    });
  });
});
