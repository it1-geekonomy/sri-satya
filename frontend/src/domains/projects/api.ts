import { getPublic } from "@/lib/api";
import type { ProjectApiItem, ProjectSummary } from "./types";

/**
 * Published projects from the CMS (admin → Projects), newest first (the backend sorts them).
 * The endpoint is paginated (default 20), so we ask for its maximum of 100.
 * Card photo = the project's banner image; location = the project's location.
 * Neither is sent by the public list yet → the card shows a placeholder / "—" until the backend adds them.
 * Empty list if the API is down.
 */
export async function getProjects(): Promise<ProjectSummary[]> {
  const projects = await getPublic<ProjectApiItem[]>("/projects/public?limit=100");
  return (projects ?? []).map((project) => ({
    slug: project.slug,
    title: project.title,
    category: project.category,
    clientName: project.clientName,
    location: project.location ?? null,
    cardImageUrl: project.bannerImageUrl ?? null,
  }));
}
