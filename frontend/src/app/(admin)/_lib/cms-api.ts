import { getApiBaseUrl } from "./auth";

export type CmsPaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type CmsRecord = Record<string, unknown> & {
  id: string;
};

export type CmsListResult = {
  items: CmsRecord[];
  meta: CmsPaginationMeta;
};

function extractApiError(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const rec = payload as { message?: unknown; error?: unknown };
  if (Array.isArray(rec.message) && rec.message.length > 0) {
    return String(rec.message[0]);
  }
  if (typeof rec.message === "string" && rec.message.trim()) {
    return rec.message;
  }
  if (typeof rec.error === "string" && rec.error.trim()) {
    return rec.error;
  }
  return fallback;
}

const RECORD_CACHE_MS = 30_000;
const LIST_CACHE_MS = 15_000;

type RecordCacheEntry = {
  record: CmsRecord;
  expiresAt: number;
};

const recordCache = new Map<string, RecordCacheEntry>();
const inflightGetById = new Map<string, Promise<CmsRecord>>();

type ListCacheEntry = {
  result: CmsListResult;
  expiresAt: number;
};

const listCache = new Map<string, ListCacheEntry>();
const inflightList = new Map<string, Promise<CmsListResult>>();

function invalidateListCachesForEndpoint(endpoint: string): void {
  const base = `${getApiBaseUrl()}${endpoint}`;
  for (const key of listCache.keys()) {
    if (key.startsWith(base)) listCache.delete(key);
  }
  for (const key of inflightList.keys()) {
    if (key.startsWith(base)) inflightList.delete(key);
  }
}

function recordCacheKey(endpoint: string, id: string): string {
  return `${endpoint}:${id}`;
}

function readRecordCache(endpoint: string, id: string): CmsRecord | null {
  const key = recordCacheKey(endpoint, id);
  const entry = recordCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    recordCache.delete(key);
    return null;
  }
  return entry.record;
}

function writeRecordCache(endpoint: string, record: CmsRecord): void {
  recordCache.set(recordCacheKey(endpoint, record.id), {
    record,
    expiresAt: Date.now() + RECORD_CACHE_MS,
  });
}

function invalidateRecordCache(endpoint: string, id: string): void {
  const key = recordCacheKey(endpoint, id);
  recordCache.delete(key);
  inflightGetById.delete(key);
}

export async function cmsList(
  endpoint: string,
  token: string,
  options: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    deleted?: boolean;
  } = {},
): Promise<CmsListResult> {
  const params = new URLSearchParams();
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.search?.trim()) params.set("search", options.search.trim());
  if (options.status && options.status !== "all") params.set("status", options.status);

  const path = options.deleted ? `${endpoint}/deleted` : endpoint;
  const query = params.toString();
  const url = `${getApiBaseUrl()}${path}${query ? `?${query}` : ""}`;

  const cached = listCache.get(url);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.result;
  }
  if (cached) listCache.delete(url);

  const existing = inflightList.get(url);
  if (existing) return existing;

  const request = (async (): Promise<CmsListResult> => {
    const response = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const payload = (await response.json().catch(() => null)) as {
      data?: unknown;
      meta?: Partial<CmsPaginationMeta>;
    } | null;

    if (!response.ok) {
      throw new Error(extractApiError(payload, "Failed to load records."));
    }

    const items = Array.isArray(payload?.data) ? (payload.data as CmsRecord[]) : [];
    const meta: CmsPaginationMeta = {
      total: payload?.meta?.total ?? items.length,
      page: payload?.meta?.page ?? options.page ?? 1,
      limit: payload?.meta?.limit ?? options.limit ?? 10,
      totalPages: payload?.meta?.totalPages ?? 1,
    };

    const result = { items, meta };
    listCache.set(url, { result, expiresAt: Date.now() + LIST_CACHE_MS });
    return result;
  })();

  inflightList.set(url, request);
  try {
    return await request;
  } finally {
    if (inflightList.get(url) === request) {
      inflightList.delete(url);
    }
  }
}

export async function cmsGetById(
  endpoint: string,
  id: string,
  token: string,
): Promise<CmsRecord> {
  const cached = readRecordCache(endpoint, id);
  if (cached) return cached;

  const key = recordCacheKey(endpoint, id);
  const existing = inflightGetById.get(key);
  if (existing) return existing;

  const request = (async () => {
    const response = await fetch(`${getApiBaseUrl()}${endpoint}/${id}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });

    const payload = (await response.json().catch(() => null)) as {
      data?: CmsRecord;
    } | null;

    if (!response.ok || !payload?.data) {
      throw new Error(extractApiError(payload, "Record not found."));
    }

    writeRecordCache(endpoint, payload.data);
    return payload.data;
  })();

  inflightGetById.set(key, request);

  try {
    return await request;
  } finally {
    inflightGetById.delete(key);
  }
}

function buildFormData(values: Record<string, unknown>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null) continue;
    if (value instanceof File) {
      formData.append(key, value);
    } else if (Array.isArray(value)) {
      const files = value.filter((item): item is File => item instanceof File);
      const strings = value.filter((item): item is string => typeof item === "string");
      for (const file of files) {
        formData.append(key, file);
      }
      if (strings.length > 0) {
        formData.append(key, JSON.stringify(strings));
      } else if (files.length === 0) {
        formData.append(key, JSON.stringify(value));
      }
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  }
  return formData;
}

export async function cmsCreate(
  endpoint: string,
  values: Record<string, unknown>,
  token: string,
  isMultipart: boolean,
): Promise<CmsRecord> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  let body: BodyInit;

  if (isMultipart) {
    body = buildFormData(values);
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(values);
  }

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    method: "POST",
    headers,
    body,
  });

  const payload = (await response.json().catch(() => null)) as {
    data?: CmsRecord;
  } | null;

  if (!response.ok || !payload?.data) {
    throw new Error(extractApiError(payload, "Failed to create record."));
  }

  writeRecordCache(endpoint, payload.data);
  invalidateListCachesForEndpoint(endpoint);
  return payload.data;
}

export type CmsUpdateResult = {
  record: CmsRecord;
  message: string;
  updatedFields: string[];
  noChanges: boolean;
};

export async function cmsUpdate(
  endpoint: string,
  id: string,
  values: Record<string, unknown>,
  token: string,
  isMultipart: boolean,
): Promise<CmsUpdateResult> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  let body: BodyInit;

  if (isMultipart) {
    body = buildFormData(values);
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(values);
  }

  const response = await fetch(`${getApiBaseUrl()}${endpoint}/${id}`, {
    method: "PATCH",
    headers,
    body,
  });

  const payload = (await response.json().catch(() => null)) as {
    data?: CmsRecord;
    message?: unknown;
    updatedFields?: unknown;
  } | null;

  if (!response.ok || !payload?.data) {
    throw new Error(extractApiError(payload, "Failed to update record."));
  }

  const updatedFields = Array.isArray(payload.updatedFields)
    ? payload.updatedFields.filter((field): field is string => typeof field === "string")
    : Object.keys(values);
  const noChanges = updatedFields.length === 0;
  const message =
    typeof payload.message === "string" && payload.message.trim()
      ? payload.message
      : noChanges
        ? "No changes found"
        : "Updated successfully";

  writeRecordCache(endpoint, payload.data);
  invalidateListCachesForEndpoint(endpoint);
  return {
    record: payload.data,
    message,
    updatedFields,
    noChanges,
  };
}

export async function cmsDelete(
  endpoint: string,
  id: string,
  token: string,
): Promise<void> {
  const response = await fetch(`${getApiBaseUrl()}${endpoint}/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(extractApiError(payload, "Failed to delete record."));
  }

  invalidateRecordCache(endpoint, id);
  invalidateListCachesForEndpoint(endpoint);
}

export async function cmsRestore(
  endpoint: string,
  id: string,
  token: string,
): Promise<void> {
  const response = await fetch(`${getApiBaseUrl()}${endpoint}/${id}/restore`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(extractApiError(payload, "Failed to restore record."));
  }

  invalidateListCachesForEndpoint(endpoint);
}
