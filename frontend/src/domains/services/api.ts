import type { Metadata } from "next";
import { API_BASE_URL, getPublicItem, type PublicItem } from "@/lib/api";

export type ApiServiceDropdownItem = {
  slug: string;
  title: string;
  serviceName: string;
};

export type ApiServiceScopeItem = {
  title: string;
  description: string;
};

export type ApiRelatedService = {
  id: string;
  serviceName: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  serviceImageUrl: string | null;
  displayOrder: number;
};

export type ApiServiceDetail = {
  id: string;
  serviceName: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  serviceImageUrl: string | null;
  content: string | null;
  scopeItems: ApiServiceScopeItem[];
  displayOrder: number;
  related?: ApiRelatedService[];
};

export type RelatedServiceCard = {
  slug: string;
  titleLines: readonly string[];
  displayOrder: number;
};

export type ResolvedServiceDetail = {
  slug: string;
  title: readonly string[];
  summary?: string;
  imageUrl: string | null;
  imageAlt: string;
  overview: readonly string[];
  contentHtml: string | null;
  scope: readonly ApiServiceScopeItem[];
  related: readonly RelatedServiceCard[];
};

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'");
}

function splitParagraphs(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\r?\n\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** Converts CMS rich-text HTML into clean plain-text paragraphs (works in both SSR and browser). */
export function htmlToParagraphs(html: string | null | undefined): string[] {
  if (!html?.trim()) return [];

  const normalized = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h[1-6]|li|blockquote|div|section|article)>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ");

  return decodeHtmlEntities(normalized)
    .split(/\n{2,}/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function toTitleLines(title: string): readonly string[] {
  const lines = title
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : [title.trim()];
}

export function mapApiServiceToDetail(api: ApiServiceDetail): ResolvedServiceDetail {
  const contentParagraphs = htmlToParagraphs(api.content);
  const shortParagraphs = splitParagraphs(api.shortDescription);
  const overview = contentParagraphs.length > 0 ? contentParagraphs : shortParagraphs;
  const contentHtml = api.content?.trim() ? api.content : null;

  const scope = Array.isArray(api.scopeItems)
    ? api.scopeItems
        .filter(
          (item): item is ApiServiceScopeItem =>
            Boolean(item) &&
            typeof item.title === "string" &&
            typeof item.description === "string" &&
            (item.title.trim().length > 0 || item.description.trim().length > 0),
        )
        .map((item) => ({
          title: item.title.trim(),
          description: item.description.trim(),
        }))
    : [];

  const related: readonly RelatedServiceCard[] = Array.isArray(api.related)
    ? api.related.map((item) => ({
        slug: item.slug,
        titleLines: toTitleLines(item.title || item.serviceName),
        displayOrder: item.displayOrder,
      }))
    : [];

  const titleText = (api.title || api.serviceName).trim();

  return {
    slug: api.slug,
    title: toTitleLines(titleText),
    summary: api.shortDescription?.trim() || undefined,
    imageUrl: api.serviceImageUrl?.trim() || null,
    imageAlt: titleText || "Service image",
    overview,
    contentHtml,
    scope,
    related,
  };
}

export async function fetchPublishedServiceBySlug(slug: string): Promise<ResolvedServiceDetail | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/services/public/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (!response.ok) return null;

    const payload = (await response.json().catch(() => null)) as {
      data?: ApiServiceDetail;
    } | null;
    if (!payload?.data) return null;

    return mapApiServiceToDetail(payload.data);
  } catch {
    return null;
  }
}

export async function getServiceDetail(slug: string): Promise<PublicItem<ResolvedServiceDetail>> {
  const result = await getPublicItem<ApiServiceDetail>(`/services/public/${encodeURIComponent(slug)}`);
  if (!result || result === "not-found") return result;
  return mapApiServiceToDetail(result);
}

export async function getServicePageMetadata(slug: string): Promise<Metadata> {
  const path = `/services/${slug}`;
  const service = await getPublicItem<ApiServiceDetail>(`/services/public/${encodeURIComponent(slug)}`);
  if (service === "not-found") {
    return { title: null, description: null, alternates: { canonical: path } };
  }
  if (!service) {
    return { title: null, description: null, alternates: { canonical: path } };
  }

  return {
    title: service.metaTitle?.trim() ? { absolute: service.metaTitle.trim() } : null,
    description: service.metaDescription?.trim() || null,
    alternates: { canonical: path },
  };
}

const DROPDOWN_CACHE_KEY = "services-dropdown";
// The saved list expires so that changes made in the CMS still reach returning visitors.
const DROPDOWN_CACHE_MS = 60 * 60 * 1000;

let dropdownRequest: Promise<ApiServiceDropdownItem[]> | null = null;

function readDropdownCache(): ApiServiceDropdownItem[] | null {
  try {
    const cached = JSON.parse(localStorage.getItem(DROPDOWN_CACHE_KEY) ?? "null") as {
      savedAt: number;
      items: ApiServiceDropdownItem[];
    } | null;
    if (!cached || !Array.isArray(cached.items) || Date.now() - cached.savedAt > DROPDOWN_CACHE_MS) return null;
    return cached.items;
  } catch {
    return null; // storage blocked or unreadable: ask the API
  }
}

function writeDropdownCache(items: ApiServiceDropdownItem[]): void {
  try {
    localStorage.setItem(DROPDOWN_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), items }));
  } catch {
    // storage blocked or full: the list is simply requested again next time
  }
}

/**
 * Published services for menus: the copy saved in the browser, else the API.
 * An empty or failed answer is not saved, so the next call tries again. Browser only.
 */
export function getServicesDropdown(): Promise<ApiServiceDropdownItem[]> {
  const cached = readDropdownCache();
  if (cached) return Promise.resolve(cached);

  dropdownRequest ??= fetchPublicServicesDropdown()
    .then((items) => {
      if (items.length > 0) writeDropdownCache(items);
      return items;
    })
    .finally(() => {
      dropdownRequest = null;
    });
  return dropdownRequest;
}

async function fetchPublicServicesDropdown(): Promise<ApiServiceDropdownItem[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/services/public`, {
      cache: "no-store",
    });
    if (!response.ok) return [];

    const payload = (await response.json().catch(() => null)) as {
      data?: unknown;
    } | null;
    if (!Array.isArray(payload?.data)) return [];

    return (payload.data as ApiServiceDropdownItem[]).filter(
      (item) =>
        Boolean(item) &&
        typeof item.slug === "string" &&
        item.slug.trim().length > 0 &&
        (typeof item.serviceName === "string" || typeof item.title === "string"),
    );
  } catch {
    return [];
  }
}
