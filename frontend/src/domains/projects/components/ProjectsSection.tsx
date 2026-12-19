"use client";

import { getProjects } from "../api";
import { useApiData } from "@/lib/useApiData";
import { PROJECTS_SECTION } from "../data";
import { ProjectsGrid } from "./ProjectsGrid";

/** Our Projects "WORK" section: loads the published projects from the CMS in the browser. Hidden while loading and when none is published. */
export function ProjectsSection() {
  const projects = useApiData(getProjects);
  if (!projects?.length) return null;

  return <ProjectsGrid eyebrow={PROJECTS_SECTION.eyebrow} projects={projects} />;
}
