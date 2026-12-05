import type { Metadata } from "next";
import CTAsection from "@/shared/components/CTAsection";
import { ProjectsGrid } from "@/domains/projects/components/ProjectsGrid";
import { PROJECTS, PROJECTS_SECTION } from "@/domains/projects/data";

export const metadata: Metadata = {
  title: "Our Projects",
  description:
    "Industrial, infrastructure and residential projects delivered by Sri Satya Constructions across Karnataka.",
};

export default function OurProjectsPage() {
  return (
    <>
      {/* Our Projects banner — built separately */}
      <ProjectsGrid eyebrow={PROJECTS_SECTION.eyebrow} projects={PROJECTS} />
      <CTAsection />
    </>
  );
}
