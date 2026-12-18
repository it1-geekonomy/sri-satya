import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProjectBySlug,
  getRelatedProjects,
  projects,
} from "@/shared/constants/ourprojectslug";
import {
  fetchPublishedProjectBySlug,
  fetchPublishedProjects,
} from "@/domains/projects/api";
import ProjectInfo from "@/app/(client)/our-projects/[slug]/ProjectInfo";
import ProjectSections from "@/app/(client)/our-projects/[slug]/ProjectSections";
import ProjectOverview from "@/app/(client)/our-projects/[slug]/ProjectOverview";
import ArchitecturalDesign from "@/app/(client)/our-projects/[slug]/ArchitecturalDesign";
import ProjectDetails from "@/app/(client)/our-projects/[slug]/ProjectDetails";
import ProjectListing from "@/app/(client)/our-projects/[slug]/ProjectListing";
import KeyHighlights from "@/app/(client)/our-projects/[slug]/KeyHighlights";
import ScopeOfWork from "@/app/(client)/our-projects/[slug]/ScopeOfWork";
import EngineeringExecution from "@/app/(client)/our-projects/[slug]/EngineeringExecution";
import ProjectInsights from "@/app/(client)/our-projects/[slug]/ProjectInsights";
import ProjectGallery from "@/app/(client)/our-projects/[slug]/ProjectGallery";
import RelatedProjectsHeading from "@/app/(client)/our-projects/[slug]/RelatedProjectsHeading";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";

// Wait for the project content without a loading screen.
export const instant = false;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

async function resolveProject(slug: string) {
  const apiProject = await fetchPublishedProjectBySlug(slug);
  return apiProject ?? getProjectBySlug(slug);
}

async function requireProject(slug: string) {
  const project = await resolveProject(slug);

  if (!project) {
    notFound();
  }

  return project;
}

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await resolveProject(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  const path = `/our-projects/${project.slug}`;

  return {
    title: project.title,
    description: `${project.title}. ${project.subtitle}`,
    alternates: {
      // Set SITE_URL to the production origin for absolute canonical URLs.
      canonical: process.env.SITE_URL
        ? new URL(path, process.env.SITE_URL).toString()
        : path,
    },
  };
}

async function ProjectDetailContent({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, apiProjects] = await Promise.all([
    requireProject(slug),
    fetchPublishedProjects(),
  ]);

  const apiRelated = apiProjects.filter((item) => item.slug !== project.slug);
  const relatedProjects = apiRelated.length > 0 ? apiRelated : getRelatedProjects(project);

  const hasDynamicOverview =
    (project.sections && project.sections.length > 0) ||
    Boolean(project.sector?.trim()) ||
    Boolean(project.completionStatus?.trim());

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
      <PageBanner
        image={project.heroImage}
        alt={project.heroImageAlt}
      />
      {project.structuredSections ? (
        <>
          <ProjectOverview
            title={project.title}
            metaItems={project.structuredSections.metaItems}
            paragraphs={project.structuredSections.overviewParagraphs}
          />
          <ProjectDetails items={project.structuredSections.projectDetails} />
          <KeyHighlights items={project.structuredSections.keyHighlights} />
          <ArchitecturalDesign description={project.structuredSections.architecturalDesign} />
          <ScopeOfWork description={project.structuredSections.scopeOfWork} />
          <EngineeringExecution description={project.structuredSections.engineeringExecution} />
          <ProjectInsights items={project.structuredSections.projectInsights} />
          <ProjectListing description={project.structuredSections.projectListing} />
        </>
      ) : hasDynamicOverview ? (
        <>
          <ProjectOverview
            title={project.title}
            metaItems={dynamicMetaItems}
            paragraphs={dynamicParagraphs}
          />
          <ProjectSections sections={project.sections} />
        </>
      ) : (
        <ProjectInfo project={project} />
      )}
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
