const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061").replace(/\/$/, "");

/** Full project cards shown on the home page. */
export const HOME_PROJECTS_VISIBLE = 4;

/**
 * Projects requested from the API: the 4 full cards + 1 more for the blurred last card.
 * The home page never renders more than 5 cards in total.
 */
export const HOME_PROJECTS_LIMIT = HOME_PROJECTS_VISIBLE + 1;

/** A project, ready for the home page card. */
export interface HomeProjectCard {
  id: string;
  slug: string;
  title: string;
  category: string; // grey label on the card
  clientName: string;
  location: string;
  imageSrc: string | null;
}

type Raw = Record<string, unknown>;

// Field names tried (in order). They follow the API description:
// id, title, slug, category, clientName, sector, location, cardImageUrl, bannerImageUrl
const TITLE_KEYS = ["title", "name"] as const;
const CATEGORY_KEYS = ["category", "categoryName", "sector"] as const;
const CLIENT_KEYS = ["clientName", "client"] as const;
const LOCATION_KEYS = ["location", "city"] as const;
const IMAGE_KEYS = ["cardImageUrl", "bannerImageUrl", "bannerImage", "imageUrl", "image", "thumbnail"] as const;
const ORDER_KEYS = ["displayOrder", "order", "sortOrder"] as const;

/** Reads a text field. An object such as { id, name } (e.g. a category) gives its name. */
function pickText(item: Raw, keys: readonly string[]): string {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value && typeof value === "object") {
      const name = (value as Raw).name;
      if (typeof name === "string" && name.trim()) return name.trim();
    }
  }
  return "";
}

/** Turns "/uploads/a.jpg" into "http://localhost:6061/uploads/a.jpg". Absolute URLs (R2 / CDN) are kept. */
function resolveUrl(url: string): string {
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function pickImage(item: Raw): string | null {
  const known = pickText(item, IMAGE_KEYS);
  if (known) return resolveUrl(known);

  for (const [key, value] of Object.entries(item)) {
    if (typeof value === "string" && value.trim() && /image|banner|thumb/i.test(key)) {
      return resolveUrl(value.trim());
    }
  }
  return null;
}

function pickOrder(item: Raw): number | null {
  for (const key of ORDER_KEYS) {
    const value = item[key];
    if (typeof value === "number") return value;
  }
  return null;
}

/** GET /api/projects/public?page=1&limit=N  ->  { statusCode, data: [...], meta } */
export async function fetchHomeProjects(
  limit: number = HOME_PROJECTS_LIMIT,
  signal?: AbortSignal,
): Promise<HomeProjectCard[]> {
  const res = await fetch(`${API_BASE_URL}/api/projects/public?page=1&limit=${limit}`, {
    method: "GET",
    headers: { accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!res.ok) throw new Error(`Projects request failed (${res.status})`);

  const body = await res.json();
  const list: unknown = Array.isArray(body?.data) ? body.data : body?.data?.items;
  if (!Array.isArray(list)) return [];

  const items = (list as Raw[]).filter(
    (item) =>
      item &&
      typeof item === "object" &&
      !item.deletedAt &&
      (item.status === undefined || item.status === "published"),
  );

  // Keep the API order, unless the projects carry a display order
  const ordered = items.some((item) => pickOrder(item) !== null)
    ? [...items].sort((a, b) => (pickOrder(a) ?? 0) - (pickOrder(b) ?? 0))
    : items;

  const seen = new Set<string>();

  return ordered
    .map((item, index): HomeProjectCard => {
      const id = typeof item.id === "string" ? item.id : `project-${index}`;
      return {
        id,
        slug: pickText(item, ["slug"]) || id,
        title: pickText(item, TITLE_KEYS),
        category: pickText(item, CATEGORY_KEYS),
        clientName: pickText(item, CLIENT_KEYS),
        location: pickText(item, LOCATION_KEYS),
        imageSrc: pickImage(item),
      };
    })
    .filter((project) => project.title && (seen.has(project.id) ? false : (seen.add(project.id), true)))
    .slice(0, limit); // never more than asked for, even if the API returns extra
}