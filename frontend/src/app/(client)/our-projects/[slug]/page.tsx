import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProjectBySlug,
  getRelatedProjects,
  projects,
} from "@/shared/constants/ourprojectslug";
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

function requireProject(slug: string) {
  const project = getProjectBySlug(slug);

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
  const project = requireProject(slug);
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

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = requireProject(slug);
  const relatedProjects = getRelatedProjects(project);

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
      ) : (
        <>
          <ProjectInfo project={project} />
          <ProjectSections sections={project.sections} />
        </>
      )}
      <ProjectGallery project={project} />
      <RelatedProjectsHeading projects={relatedProjects} />
      <CTAsection />
    </article>
  );
}
