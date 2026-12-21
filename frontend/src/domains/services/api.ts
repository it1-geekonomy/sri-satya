import { API_BASE_URL } from "@/lib/api";
import { services, type Service, type ServiceSlug } from "./data";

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
  serviceImageUrl: string | null;
  content: string | null;
  scopeItems: ApiServiceScopeItem[];
  displayOrder: number;
  related?: ApiRelatedService[];
};

export type RelatedServiceCard = {
  slug: string;
  titleLines: readonly string[];
};

export type ResolvedServiceDetail = {
  slug: string;
  title: readonly string[];
  summary?: string;
  imageUrl: string;
  imageAlt: string;
  overview: readonly string[];
  scope: readonly ApiServiceScopeItem[];
  related: readonly RelatedServiceCard[];
};

const FALLBACK_SERVICE_IMAGE = "/images/services/industrial-construction.webp";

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

function isStaticServiceSlug(slug: string): slug is ServiceSlug {
  return Object.prototype.hasOwnProperty.call(services, slug);
}

function toTitleLines(title: string): readonly string[] {
  const lines = title
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : [title.trim()];
}

export function getStaticServiceDetail(slug: string): ResolvedServiceDetail | null {
  if (!isStaticServiceSlug(slug)) return null;
  const service: Service = services[slug];
  const related = (Object.entries(services) as [ServiceSlug, Service][])
    .filter(([otherSlug]) => otherSlug !== slug)
    .map(([otherSlug, other]) => ({
      slug: otherSlug,
      titleLines: other.cardTitle ?? other.title,
    }));

  return {
    slug,
    title: service.title,
    summary: service.summary,
    imageUrl: `/images/services/${slug}.webp`,
    imageAlt: service.imageAlt,
    overview: service.overview,
    scope: service.scope,
    related,
  };
}

export function mapApiServiceToDetail(api: ApiServiceDetail): ResolvedServiceDetail {
  const staticFallback = getStaticServiceDetail(api.slug);
  const contentParagraphs = htmlToParagraphs(api.content);
  const shortParagraphs = splitParagraphs(api.shortDescription);
  const overview =
    contentParagraphs.length > 0
      ? contentParagraphs
      : shortParagraphs.length > 0
        ? shortParagraphs
        : staticFallback?.overview ?? [];

  const scopeFromApi = Array.isArray(api.scopeItems)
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

  const scope = scopeFromApi.length > 0 ? scopeFromApi : (staticFallback?.scope ?? []);

  const related: readonly RelatedServiceCard[] = Array.isArray(api.related)
    ? api.related.map((item) => {
        const relatedStatic: Service | null = isStaticServiceSlug(item.slug) ? services[item.slug] : null;
        const rawTitle = (item.title || item.serviceName).trim();
        const matchesStaticTitle =
          relatedStatic && rawTitle.toLowerCase() === relatedStatic.title.join(" ").toLowerCase();
        return {
          slug: item.slug,
          titleLines: matchesStaticTitle
            ? (relatedStatic.cardTitle ?? relatedStatic.title)
            : toTitleLines(rawTitle),
        };
      })
    : staticFallback?.related ?? [];

  const imageUrl =
    api.serviceImageUrl?.trim() ||
    staticFallback?.imageUrl ||
    FALLBACK_SERVICE_IMAGE;

  const rawPageTitle = (api.title || api.serviceName).trim();
  const title =
    staticFallback && rawPageTitle.toLowerCase() === staticFallback.title.join(" ").toLowerCase()
      ? staticFallback.title
      : toTitleLines(rawPageTitle);

  return {
    slug: api.slug,
    title,
    summary: api.shortDescription?.trim() || staticFallback?.summary,
    imageUrl,
    imageAlt: api.title?.trim() || api.serviceName?.trim() || staticFallback?.imageAlt || "Service image",
    overview,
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

export async function resolveServiceBySlug(slug: string): Promise<ResolvedServiceDetail | null> {
  const apiService = await fetchPublishedServiceBySlug(slug);
  return apiService ?? getStaticServiceDetail(slug);
}

export async function fetchPublicServicesDropdown(): Promise<ApiServiceDropdownItem[]> {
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
