import { API_BASE_URL, getPublicPage, type PageMeta } from "@/lib/api";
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
  cardImageUrl: string | null;
  bannerImageUrl: string | null;
  galleryImages: string[];
  sections: ProjectSectionItem[];
};

/** Backend project → card. Card photo = CMS "Card Image"; older projects without one fall back to the banner image. */
function toProjectSummary(project: ProjectApiItem): ProjectSummary {
  return {
    slug: project.slug,
    title: project.title,
    category: project.category,
    clientName: project.clientName,
    location: project.location ?? null,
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

export async function fetchPublishedProjects(): Promise<Project[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/projects/public?limit=50`, {
      cache: "no-store",
    });
    if (!response.ok) return [];

    const payload = (await response.json().catch(() => null)) as {
      data?: unknown;
    } | null;
    if (!Array.isArray(payload?.data)) return [];

    return (payload.data as ApiProject[]).map(mapApiProjectToProject);
  } catch {
    return [];
  }
}
