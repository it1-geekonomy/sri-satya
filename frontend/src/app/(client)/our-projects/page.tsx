import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { ProjectsSection } from "@/domains/projects/components/ProjectsSection";
import { PROJECTS_BANNER } from "@/domains/projects/data";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.ourProjects.path,
  STATIC_PAGE_SEO.ourProjects.title,
  STATIC_PAGE_SEO.ourProjects.description,
);

export default function OurProjectsPage() {
  return (
    <>
      <PageBanner image={PROJECTS_BANNER.image} mobileImage={PROJECTS_BANNER.mobileImage} title={PROJECTS_BANNER.title} />
      {/* Projects load in the browser (first page too): screen-based page size, visible in Network → Fetch/XHR. */}
      <ProjectsSection />
      <CTAsection />
    </>
  );
}
