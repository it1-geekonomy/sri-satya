import type { Metadata } from "next";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { ProjectsGrid } from "@/domains/projects/components/ProjectsGrid";
import { PROJECTS, PROJECTS_BANNER, PROJECTS_SECTION } from "@/domains/projects/data";

export const metadata: Metadata = {
  title: "Our Projects",
  description:
    "Industrial, infrastructure and residential projects delivered by Sri Satya Constructions across Karnataka.",
};

export default function OurProjectsPage() {
  return (
    <>
      <PageBanner image={PROJECTS_BANNER.image} mobileImage={PROJECTS_BANNER.mobileImage} title={PROJECTS_BANNER.title} />
      <ProjectsGrid eyebrow={PROJECTS_SECTION.eyebrow} projects={PROJECTS} />
      <CTAsection />
    </>
  );
}
