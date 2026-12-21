import { getPublicPage, type PageMeta } from "@/lib/api";
import type { ProjectApiItem, ProjectSummary } from "./types";

/** Backend project → card. Card photo = the project's banner image. */
function toProjectSummary(project: ProjectApiItem): ProjectSummary {
  return {
    slug: project.slug,
    title: project.title,
    category: project.category,
    clientName: project.clientName,
    location: project.location ?? null,
    cardImageUrl: project.bannerImageUrl ?? null,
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
