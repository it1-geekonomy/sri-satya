const DEFAULT_API_ORIGIN = "http://localhost:6061";

function stripTrailingSlashes(value: string): string {
  return value.replace(/\/+$/, "");
}

/**
 * Backend origin without `/api`, e.g. http://localhost:6061.
 * Accepts NEXT_PUBLIC_API_URL with or without the `/api` suffix.
 */
export function getApiOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const base = stripTrailingSlashes(configured || DEFAULT_API_ORIGIN);
  return base.replace(/\/api$/i, "") || DEFAULT_API_ORIGIN;
}

/**
 * Backend API base URL, always ending with a single `/api`.
 * Set NEXT_PUBLIC_API_URL in .env.local for other environments.
 */
export const API_BASE_URL = `${getApiOrigin()}/api`;

/** Turns "/uploads/a.jpg" into "http://localhost:6061/uploads/a.jpg". Absolute URLs are kept. */
export function resolveApiAssetUrl(url: string): string {
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${getApiOrigin()}${url.startsWith("/") ? "" : "/"}${url}`;
}

/**
 * GET a public (no login) endpoint and return its `data` field.
 * Returns null if the API is down or answers with an error, so a page section can hide instead of crashing.
 */
export async function getPublic<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T };
    return json.data ?? null;
  } catch {
    return null;
  }
}

/** Page info the backend sends with paginated lists. */
export type PageMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/**
 * GET one page of a paginated public list: returns its `data` and `meta` (page, totalPages…).
 * Returns null if the API is down or answers with an error.
 */
export async function getPublicPage<T>(path: string): Promise<{ data: T[]; meta: PageMeta } | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T[]; meta?: PageMeta };
    if (!json.data || !json.meta) return null;
    return { data: json.data, meta: json.meta };
  } catch {
    return null;
  }
}

/** Result of loading one item: the item, "not-found" (404 → show the Not found page), or null (API down). */
export type PublicItem<T> = T | "not-found" | null;

/** GET one public item, e.g. /blogs/public/my-slug. */
export async function getPublicItem<T>(path: string): Promise<PublicItem<T>> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`);
    if (res.status === 404) return "not-found";
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T };
    return json.data ?? null;
  } catch {
    return null;
  }
}
