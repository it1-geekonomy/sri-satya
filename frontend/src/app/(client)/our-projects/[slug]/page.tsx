import { Suspense } from "react";
import type { Metadata } from "next";
import { fetchPublishedProjectBySlug } from "@/domains/projects/api";
import { ProjectDetail } from "@/domains/projects/components/ProjectDetail";
import CTAsection from "@/shared/components/CTAsection";
import { buildPageMetadata, PROJECT_SLUG_SEO } from "@/shared/constants/seo";

// Wait for the project content without a loading screen.
export const instant = false;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const path = `/our-projects/${slug}`;
  const preset = PROJECT_SLUG_SEO[slug];
  if (preset) {
    return buildPageMetadata(path, preset.title, preset.description);
  }

  const project = await fetchPublishedProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found", alternates: { canonical: path } };
  }

  return {
    title: project.title,
    description: `${project.title}. ${project.subtitle}`,
    alternates: { canonical: `/our-projects/${project.slug}` },
  };
}

async function ProjectRouteContent({ params }: ProjectPageProps) {
  const { slug } = await params;

  return (
    <article className="flex w-full flex-1 flex-col bg-white">
      <ProjectDetail slug={slug} />
      <CTAsection />
    </article>
  );
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={null}>
      <ProjectRouteContent params={params} />
    </Suspense>
  );
}
