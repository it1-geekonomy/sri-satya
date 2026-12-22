// Runs in the browser (called from the useHomeBlogs hook), so the request shows in the Network tab.

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061").replace(/\/$/, "");

const PAGE_SIZE = 20; // API default limit
const MAX_PAGES = 10; // safety cap: at most 200 blogs on the home page

/** A blog, ready for the home page card. */
export interface HomeBlog {
  id: string;
  slug: string;
  title: string;
  description: string;
  day: string; // "01"
  month: string; // "Nov"
  imageSrc: string | null;
}

type Raw = Record<string, unknown>;

// Dev-only logs, shown in the browser console.
const debug = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== "production") console.log("[homeBlogs]", ...args);
};

// Field names tried (in order). They follow the CMS form: Title, Slug, Blog Date, Short Description, Card Image, Banner Image.
const TITLE_KEYS = ["title", "name"] as const;
const SLUG_KEYS = ["slug"] as const;
const DATE_KEYS = ["blogDate", "date", "publishedAt", "createdAt"] as const;
const DESCRIPTION_KEYS = ["shortDescription", "description", "excerpt", "summary"] as const;
const IMAGE_KEYS = ["cardImageUrl", "bannerImageUrl", "bannerImage", "imageUrl", "image", "thumbnail"] as const;
const BODY_KEYS = ["contentBeforeImage", "content", "contentBefore"] as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pickString(item: Raw, keys: readonly string[]): string {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

/** Turns "/uploads/a.jpg" into "http://localhost:6061/uploads/a.jpg". Absolute URLs (R2 / CDN) are kept. */
function resolveUrl(url: string): string {
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function pickImage(item: Raw): string | null {
  const known = pickString(item, IMAGE_KEYS);
  if (known) return resolveUrl(known);

  // Fallback: any text field named like an image/banner/thumbnail, but never the article's inner "content" images
  for (const [key, value] of Object.entries(item)) {
    if (typeof value !== "string" || !value.trim()) continue;
    if (/^content/i.test(key)) continue;
    if (/image|banner|thumb/i.test(key)) return resolveUrl(value.trim());
  }
  return null;
}

/** "2026-11-01" or "2026-11-01T00:00:00.000Z" -> day "01", month "Nov" (read from the text, so no timezone shift). */
function parseDate(raw: string): { day: string; month: string; sortKey: string } {
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, year, month, day] = match;
    return { day, month: MONTHS[Number(month) - 1] ?? "", sortKey: `${year}${month}${day}` };
  }

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return { day: "", month: "", sortKey: "" };

  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return { day, month: MONTHS[date.getUTCMonth()], sortKey: `${date.getUTCFullYear()}${month}${day}` };
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pickDescription(item: Raw): string {
  const short = pickString(item, DESCRIPTION_KEYS);
  if (short) return short;

  // No short description in the CMS: use the start of the article text
  const text = stripHtml(pickString(item, BODY_KEYS));
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

async function fetchPage(page: number, signal?: AbortSignal): Promise<{ data?: unknown; meta?: { totalPages?: number } }> {
  const res = await fetch(`${API_BASE_URL}/api/blogs/public?page=${page}&limit=${PAGE_SIZE}`, {
    method: "GET",
    headers: { accept: "application/json" },
    cache: "no-store",
    signal,
  });

  debug(`GET ${res.url} -> ${res.status}`);
  if (!res.ok) throw new Error(`Blogs request failed (${res.status})`);
  return res.json();
}

/** GET /api/blogs/public (all pages)  ->  published blogs, newest first. Returns [] if the API fails. */
export async function fetchHomeBlogs(signal?: AbortSignal): Promise<HomeBlog[]> {
  try {
    const first = await fetchPage(1, signal);
    const totalPages = Math.min(Number(first.meta?.totalPages) || 1, MAX_PAGES);

    const rest = await Promise.all(
      Array.from({ length: Math.max(totalPages - 1, 0) }, (_, i) => fetchPage(i + 2, signal)),
    );

    const items = [first, ...rest].flatMap((body) => (Array.isArray(body?.data) ? (body.data as Raw[]) : []));

    debug(`API returned ${items.length} blog(s)`);

    const seen = new Set<string>();

    const result = items
      .filter((item) => item && typeof item === "object" && !item.deletedAt)
      .filter((item) => item.status === undefined || item.status === "published")
      .map((item, index) => {
        const id = typeof item.id === "string" ? item.id : `blog-${index}`;
        const title = pickString(item, TITLE_KEYS);
        const slug = pickString(item, SLUG_KEYS) || id;
        const { day, month, sortKey } = parseDate(pickString(item, DATE_KEYS));

        return {
          sortKey,
          blog: {
            id,
            slug,
            title,
            description: pickDescription(item),
            day,
            month,
            imageSrc: pickImage(item),
          } satisfies HomeBlog,
        };
      })
      .filter(({ blog }) => blog.title && (seen.has(blog.id) ? false : (seen.add(blog.id), true)))
      .sort((a, b) => b.sortKey.localeCompare(a.sortKey)) // newest first
      .map(({ blog }) => blog);

    debug(`showing ${result.length} blog(s)`);
    if (items.length > 0 && result.length === 0) {
      debug("all blogs were filtered out. Fields of the first item:", Object.keys(items[0] ?? {}), "status:", items[0]?.status);
    }

    return result;
  } catch (error) {
    // A cancelled request (the page was left) is not a failure: let the hook ignore it.
    if ((error as { name?: string })?.name === "AbortError") throw error;
    console.error("[homeBlogs] request failed:", error);
    return [];
  }
}