"use client";

import { useCallback, useState } from "react";
import type { PageMeta } from "@/lib/api";
import { usePagedList } from "@/lib/usePagedList";
import { getProjectsPage } from "../api";
import { PROJECTS_AUTO_PAGES_PER_CLICK, PROJECTS_PAGE_SIZES, PROJECTS_SECTION } from "../data";
import type { ProjectSummary } from "../types";
import { ProjectsGrid } from "./ProjectsGrid";

/** Page size for this screen (browser only; the server render shows skeletons, so the value is not visible there). */
function pageSizeForScreen() {
  if (typeof window === "undefined") return PROJECTS_PAGE_SIZES.desktop;
  return window.matchMedia("(min-width: 768px)").matches ? PROJECTS_PAGE_SIZES.desktop : PROJECTS_PAGE_SIZES.mobile;
}
const projectKey = (project: ProjectSummary) => project.slug;

interface ProjectsSectionProps {
  initialData?: { items: ProjectSummary[]; meta: PageMeta } | null;
}

/**
 * Our Projects "WORK" section: loads the CMS projects 4 / 8 at a time (phone / tablet+desktop; each page = one API call).
 * First page + "Load more" → every click loads one more page (no loading by scroll), so the CTA and footer are always reachable.
 * Skeleton cards while loading; hidden when no project is published or if the first load fails.
 */
export function ProjectsSection({ initialData = null }: ProjectsSectionProps) {
  // Picked once when the page opens, so all pages use the same size (page numbers stay correct).
  const [pageSize] = useState(pageSizeForScreen);
  const loadProjects = useCallback((page: number) => getProjectsPage(page, pageSize), [pageSize]);
  const list = usePagedList(loadProjects, projectKey, {
    autoPagesPerClick: PROJECTS_AUTO_PAGES_PER_CLICK,
    initialData,
  });
  // Nothing published, or the first load failed → no section. While the first page loads → skeleton cards.
  if (list.items.length === 0 && !list.loading) return null;

  return (
    <ProjectsGrid
      eyebrow={PROJECTS_SECTION.eyebrow}
      projects={list.items}
      hasMore={list.hasMore}
      loading={list.loading}
      failed={list.failed}
      autoLoad={list.autoLoad}
      onLoadMore={list.loadMore}
      onRetry={list.retry}
    />
  );
}
