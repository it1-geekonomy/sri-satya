import type { Project } from "@/shared/constants/ourprojecttypes";
import foxconnElephantProject from "../../data/projects/foxconn-elephant-project";
import prakruthiResorts from "../../data/projects/prakruthi-resorts";
import sampleCommercialCampus from "../../data/projects/sample-commercial-campus";
import sampleIndustrialFacility from "../../data/projects/sample-industrial-facility";
import sampleProject from "../../data/projects/sample-project";

const projectData = {
  "foxconn-elephant-project": foxconnElephantProject,
  "prakruthi-resorts": prakruthiResorts,
  "sample-industrial-facility": sampleIndustrialFacility,
  "sample-commercial-campus": sampleCommercialCampus,
  "sample-project": sampleProject,
} satisfies Record<string, Omit<Project, "slug">>;

export const projects: Project[] = Object.entries(projectData).map(
  ([slug, project]) => ({
    ...project,
    slug,
  }),
);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getRelatedProjects(project: Project): Project[] {
  return [...new Set(project.relatedSlugs ?? [])]
    .filter((slug) => slug !== project.slug)
    .map(getProjectBySlug)
    .filter((related): related is Project => related !== undefined);
}
