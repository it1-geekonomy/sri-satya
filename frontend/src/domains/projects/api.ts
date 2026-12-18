import { getApiBaseUrl } from "@/shared/lib/api";
import { p, type Project, type ProjectSectionItem } from "@/shared/constants/ourprojecttypes";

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
  bannerImageUrl: string | null;
  galleryImages: string[];
  sections: ProjectSectionItem[];
};

const FALLBACK_BANNER = "/images/ourprojects/banner-resort.png";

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
    clientName: api.clientName?.trim() || api.sector?.trim() || api.category,
    location: api.location?.trim() || "",
    services: api.serviceScope?.trim() || api.category,
    heroImage: api.bannerImageUrl?.trim() || FALLBACK_BANNER,
    heroImageAlt: api.title,
    content: paragraphs.map(p),
    sections: Array.isArray(api.sections) ? api.sections : [],
    gallery,
  };
}

export async function fetchPublishedProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const response = await fetch(
      `${getApiBaseUrl()}/projects/public/${encodeURIComponent(slug)}`,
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
    const response = await fetch(`${getApiBaseUrl()}/projects/public?limit=50`, {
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
