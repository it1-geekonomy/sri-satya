const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061").replace(/\/$/, "");

// Same naming as the other public endpoints (blogs/public, projects/public). Change it here if yours differs.
const SERVICES_ENDPOINT = "/api/services/public";

/** Only what the home page needs from a CMS service: its slug (and its title, to match it with a home row). */
export interface CmsServiceSlug {
  slug: string;
  title: string;
}

type Raw = Record<string, unknown>;

const ORDER_KEYS = ["displayOrder", "order", "sortOrder"] as const;

function titleOf(item: Raw): string {
  const value = item.title ?? item.name;
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.filter((part) => typeof part === "string").join(" ").trim();
  return "";
}

function orderOf(item: Raw): number | null {
  for (const key of ORDER_KEYS) {
    if (typeof item[key] === "number") return item[key] as number;
  }
  return null;
}

/** GET /api/services/public  ->  [{ slug, title }] of the published services, in CMS order. */
export async function fetchServiceSlugs(signal?: AbortSignal): Promise<CmsServiceSlug[]> {
  const res = await fetch(`${API_BASE_URL}${SERVICES_ENDPOINT}?page=1&limit=50`, {
    method: "GET",
    headers: { accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!res.ok) throw new Error(`Services request failed (${res.status})`);

  const body = await res.json();
  const list: unknown = Array.isArray(body?.data) ? body.data : body?.data?.items;
  if (!Array.isArray(list)) return [];

  const items = (list as Raw[]).filter(
    (item) =>
      item &&
      typeof item === "object" &&
      !item.deletedAt &&
      (item.status === undefined || item.status === "published") &&
      typeof item.slug === "string" &&
      item.slug.trim(),
  );

  const ordered = items.some((item) => orderOf(item) !== null)
    ? [...items].sort((a, b) => (orderOf(a) ?? 0) - (orderOf(b) ?? 0))
    : items;

  return ordered.map((item) => ({ slug: (item.slug as string).trim(), title: titleOf(item) }));
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Link of a home row: /services/<slug of the CMS service>.
 * The CMS service is found by (1) the same slug as the row id, (2) the same title, (3) the same position in the list.
 * If nothing is found (or the CMS has not answered yet), the row keeps its own link.
 */
export function resolveServiceHref(
  cmsServices: readonly CmsServiceSlug[],
  row: { id: string; title: string; fallbackHref: string },
  index: number,
): string {
  const match =
    cmsServices.find((service) => service.slug === row.id) ??
    cmsServices.find((service) => normalize(service.title) === normalize(row.title)) ??
    cmsServices[index];

  return match ? `/services/${match.slug}` : row.fallbackHref;
}