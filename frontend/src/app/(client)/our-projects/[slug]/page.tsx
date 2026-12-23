import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { fetchPublishedProjectSeo } from "@/domains/projects/api";
import { ProjectDetail } from "@/domains/projects/components/ProjectDetail";
import CTAsection from "@/shared/components/CTAsection";

// Wait for the project content without a loading screen.
export const instant = false;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  "use cache";
  cacheLife("minutes");

  const { slug } = await params;
  const path = `/our-projects/${slug}`;
  const project = await fetchPublishedProjectSeo(slug);
  if (!project) {
    return { title: null, description: null, alternates: { canonical: path } };
  }

  return {
    title: project.metaTitle?.trim() ? { absolute: project.metaTitle.trim() } : null,
    description: project.metaDescription?.trim() || null,
    alternates: { canonical: path },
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
