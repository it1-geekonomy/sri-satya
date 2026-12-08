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

  return { items, meta };
}

export async function cmsGetById(
  endpoint: string,
  id: string,
  token: string,
): Promise<CmsRecord> {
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

  return payload.data;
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
      if (strings.length > 0 || files.length === 0) {
        formData.append(key, JSON.stringify(strings));
      }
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

  return payload.data;
}

export async function cmsUpdate(
  endpoint: string,
  id: string,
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

  const response = await fetch(`${getApiBaseUrl()}${endpoint}/${id}`, {
    method: "PATCH",
    headers,
    body,
  });

  const payload = (await response.json().catch(() => null)) as {
    data?: CmsRecord;
  } | null;

  if (!response.ok || !payload?.data) {
    throw new Error(extractApiError(payload, "Failed to update record."));
  }

  return payload.data;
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
}
