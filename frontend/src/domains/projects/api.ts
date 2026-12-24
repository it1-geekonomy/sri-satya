import { API_BASE_URL, getPublicItem, getPublicPage, type PageMeta, type PublicItem } from "@/lib/api";
import { p, type Project, type ProjectSectionItem } from "@/shared/constants/ourprojecttypes";
import type { ProjectApiItem, ProjectSummary } from "./types";

export type ApiProject = {
  id: string;
  title: string;
  slug: string;
  category: string;
  clientName: string | null;
  location: string | null;
  sector: string | null;
  completionStatus: string | null;
  serviceScope: string | null;
  shortDescription: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  cardImageUrl: string | null;
  bannerImageUrl: string | null;
  galleryImages: string[];
  sections: ProjectSectionItem[];
  related?: ProjectApiItem[] | { data: ProjectApiItem[]; meta?: PageMeta };
};

export async function fetchPublishedProjectSeo(slug: string) {
  try {
    const response = await fetch(
      API_BASE_URL + "/projects/public/" + encodeURIComponent(slug) + "?limit=1&page=1",
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: ApiProject };
    return payload.data ?? null;
  } catch {
    return null;
  }
}

/** Backend project → card. Card photo = CMS "Card Image"; older projects without one fall back to the banner image. */
function toProjectSummary(project: ProjectApiItem): ProjectSummary {
  return {
    slug: project.slug,
    title: project.title,
    category: project.category,
    clientName: project.clientName,
    location: project.location ?? null,
    completionStatus: project.completionStatus?.trim() || null,
    cardImageUrl: project.cardImageUrl ?? project.bannerImageUrl ?? null,
  };
}

/**
 * One page of published projects from the CMS (admin → Projects), newest first (the backend sorts them).
 * Each "Load more" / auto-load asks for the next page: /api/projects/public?page=N&limit=8.
 * null if the API is down.
 */
export async function getProjectsPage(
  page: number,
  limit: number,
): Promise<{ items: ProjectSummary[]; meta: PageMeta } | null> {
  const result = await getPublicPage<ProjectApiItem>(`/projects/public?page=${page}&limit=${limit}`);
  if (!result) return null;
  return { items: result.data.map(toProjectSummary), meta: result.meta };
}

export function splitParagraphs(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\r?\n\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function mapApiProjectToProject(api: ApiProject): Project {
  const paragraphs = splitParagraphs(api.shortDescription);
  const gallery = Array.isArray(api.galleryImages)
    ? api.galleryImages.filter((url): url is string => typeof url === "string" && url.trim().length > 0)
    : [];

  return {
    slug: api.slug,
    title: api.title,
    subtitle: paragraphs[0] ?? "",
    category: api.category,
    sector: api.sector ?? undefined,
    completionStatus: api.completionStatus ?? undefined,
    clientName: api.clientName?.trim() || "—",
    location: api.location?.trim() || "",
    services: api.serviceScope?.trim() || api.category,
    heroImage: api.bannerImageUrl?.trim() || "",
    heroImageAlt: api.title,
    cardImageUrl: api.cardImageUrl?.trim() || api.bannerImageUrl?.trim() || null,
    content: paragraphs.map(p),
    sections: Array.isArray(api.sections) ? api.sections : [],
    gallery,
  };
}

export async function fetchPublishedProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/projects/public/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (!response.ok) return null;

    const payload = (await response.json().catch(() => null)) as {
      data?: ApiProject;
    } | null;
    if (!payload?.data) return null;

    return mapApiProjectToProject(payload.data);
  } catch {
    return null;
  }
}

function mapRelatedProject(item: ProjectApiItem): Project {
  return {
    slug: item.slug,
    title: item.title,
    subtitle: "",
    category: item.category,
    clientName: item.clientName?.trim() || "—",
    location: item.location?.trim() || "",
    services: item.category,
    heroImage: item.bannerImageUrl?.trim() || "",
    heroImageAlt: item.title,
    cardImageUrl: item.cardImageUrl?.trim() || item.bannerImageUrl?.trim() || null,
    content: [],
    gallery: [],
  };
}

const RELATED_PROJECT_LIMIT = 3;

function relatedPageMeta(meta: PageMeta, page: number, limit: number): PageMeta {
  const total = Math.min(meta.total, RELATED_PROJECT_LIMIT);
  return { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getProjectDetail(
  slug: string,
): Promise<PublicItem<{ project: Project; related: Project[]; relatedMeta: PageMeta }>> {
  const limit = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? 1 : 2;
  const result = await getPublicItem<ApiProject>(
    "/projects/public/" + encodeURIComponent(slug) + "?limit=" + limit + "&page=1",
  );
  if (!result || result === "not-found") return result;

  const project = mapApiProjectToProject(result);
  const relatedItems = Array.isArray(result.related)
    ? result.related
    : (result.related?.data ?? []);
  const related = relatedItems.map(mapRelatedProject);
  const meta = !Array.isArray(result.related) ? result.related?.meta : undefined;
  let total = meta?.total ?? related.length;
  // The detail endpoint can report only the same-category count on a full page.
  // All other published projects are eligible as fallback related projects.
  if (meta && total < RELATED_PROJECT_LIMIT) {
    const published = await getPublicPage<ProjectApiItem>("/projects/public?page=1&limit=1");
    if (published) total = Math.max(total, published.meta.total - 1);
  }
  const relatedMeta = relatedPageMeta({ total, page: 1, limit, totalPages: 1 }, 1, limit);
  return { project, related, relatedMeta };
}

export async function getRelatedProjectsPage(slug: string, page: number, limit: number) {
  const offset = (page - 1) * limit;
  const remaining = RELATED_PROJECT_LIMIT - offset;
  if (remaining <= 0) return null;
  const result = await getPublicItem<ApiProject>(
    "/projects/public/" + encodeURIComponent(slug) + "?limit=" + limit + "&page=" + page,
  );
  if (!result || result === "not-found" || !result.related || Array.isArray(result.related) || !result.related.meta) {
    return null;
  }
  return {
    projects: result.related.data.slice(0, Math.min(limit, remaining)).map(mapRelatedProject),
    meta: relatedPageMeta(result.related.meta, page, limit),
  };
}
