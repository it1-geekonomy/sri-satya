"use client";

import { usePagedList } from "@/lib/usePagedList";
import { getProjectsPage } from "../api";
import { PROJECTS_PAGE_SIZE, PROJECTS_SECTION } from "../data";
import type { ProjectSummary } from "../types";
import { ProjectsGrid } from "./ProjectsGrid";

const loadProjects = (page: number) => getProjectsPage(page, PROJECTS_PAGE_SIZE);
const projectKey = (project: ProjectSummary) => project.slug;

/**
 * Our Projects "WORK" section: loads the CMS projects 8 at a time (each page = one API call).
 * First 8 + "Load more" → after one click, the next pages load by themselves while scrolling.
 * Hidden while the first page loads, when no project is published, or if the first load fails.
 */
export function ProjectsSection() {
  const list = usePagedList(loadProjects, projectKey);
  if (list.items.length === 0) return null;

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
