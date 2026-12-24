import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { getProjectsPage } from "@/domains/projects/api";
import { ProjectsSection } from "@/domains/projects/components/ProjectsSection";
import { PROJECTS_BANNER, PROJECTS_PAGE_SIZES } from "@/domains/projects/data";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.ourProjects.path,
  STATIC_PAGE_SEO.ourProjects.title,
  STATIC_PAGE_SEO.ourProjects.description,
);

async function getInitialProjects() {
  "use cache";
  cacheLife("minutes");
  return getProjectsPage(1, PROJECTS_PAGE_SIZES.desktop);
}

async function ProjectsListSection() {
  const initialData = await getInitialProjects();
  return <ProjectsSection initialData={initialData} />;
}

export default function OurProjectsPage() {
  return (
    <>
      <PageBanner image={PROJECTS_BANNER.image} mobileImage={PROJECTS_BANNER.mobileImage} title={PROJECTS_BANNER.title} />
      <Suspense fallback={<ProjectsSection />}>
        <ProjectsListSection />
      </Suspense>
      <CTAsection />
    </>
  );
}
