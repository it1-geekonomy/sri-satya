import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchPublishedProjectBySlug,
  fetchPublishedProjects,
} from "@/domains/projects/api";
import ProjectSections from "@/app/(client)/our-projects/[slug]/ProjectSections";
import ProjectOverview from "@/app/(client)/our-projects/[slug]/ProjectOverview";
import ProjectGallery from "@/app/(client)/our-projects/[slug]/ProjectGallery";
import RelatedProjectsHeading from "@/app/(client)/our-projects/[slug]/RelatedProjectsHeading";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { buildPageMetadata, PROJECT_SLUG_SEO } from "@/shared/constants/seo";

// Wait for the project content without a loading screen.
export const instant = false;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

async function resolveProject(slug: string) {
  return fetchPublishedProjectBySlug(slug);
}

async function requireProject(slug: string) {
  const project = await resolveProject(slug);

  if (!project) {
    notFound();
  }

  return project;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const path = `/our-projects/${slug}`;
  const preset = PROJECT_SLUG_SEO[slug];
  if (preset) {
    return buildPageMetadata(path, preset.title, preset.description);
  }

  const project = await resolveProject(slug);
  if (!project) {
    return { title: "Project Not Found", alternates: { canonical: path } };
  }

  return {
    title: project.title,
    description: `${project.title}. ${project.subtitle}`,
    alternates: { canonical: `/our-projects/${project.slug}` },
  };
}

async function ProjectDetailContent({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, apiProjects] = await Promise.all([
    requireProject(slug),
    fetchPublishedProjects(),
  ]);

  const relatedProjects = apiProjects.filter((item) => item.slug !== project.slug);

  const dynamicMetaItems = [
    project.location,
    project.sector,
    project.category,
    project.completionStatus,
  ].filter((value): value is string => Boolean(value?.trim()));

  const dynamicParagraphs = project.content
    .map((item) => (item.type === "paragraph" ? item.text : ""))
    .filter(Boolean);

  return (
    <article className="flex w-full flex-1 flex-col bg-white">
      {project.heroImage && (
        <PageBanner
          image={project.heroImage}
          alt={project.heroImageAlt}
          focus="top"
        />
      )}
      <ProjectOverview
        title={project.title}
        metaItems={dynamicMetaItems}
        paragraphs={dynamicParagraphs}
      />
      <ProjectSections sections={project.sections} />
      <ProjectGallery project={project} />
      <RelatedProjectsHeading projects={relatedProjects} />
      <CTAsection />
    </article>
  );
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={null}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
