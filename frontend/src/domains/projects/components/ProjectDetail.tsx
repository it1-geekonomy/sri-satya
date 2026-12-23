"use client";

import { useEffect } from "react";
import { notFound } from "next/navigation";
import { useDetail } from "@/lib/useDetail";
import { DetailStatus } from "@/shared/components/detail-status/DetailStatus";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import ProjectOverview from "@/app/(client)/our-projects/[slug]/ProjectOverview";
import ProjectSections from "@/app/(client)/our-projects/[slug]/ProjectSections";
import ProjectGallery from "@/app/(client)/our-projects/[slug]/ProjectGallery";
import RelatedProjectsHeading from "@/app/(client)/our-projects/[slug]/RelatedProjectsHeading";
import { getProjectDetail } from "../api";

export function ProjectDetail({ slug }: { slug: string }) {
  const { state, retry } = useDetail(slug, getProjectDetail);

  const title = state.status === "ready" ? state.data.project.title : null;
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  if (state.status === "not-found") notFound();
  if (state.status !== "ready") return <DetailStatus status={state.status} onRetry={retry} />;

  const { project, related } = state.data;

  const metaItems = project.services?.trim() ? [project.services.trim()] : [];

  const dynamicParagraphs = project.content
    .map((item) => (item.type === "paragraph" ? item.text : ""))
    .filter(Boolean);

  return (
    <>
      {project.heroImage && (
        <PageBanner
          image={project.heroImage}
          alt={project.heroImageAlt}
          imageClassName="object-top"
        />
      )}
      <ProjectOverview
        title={project.title}
        metaItems={metaItems}
        paragraphs={dynamicParagraphs}
      />
      <ProjectSections sections={project.sections} />
      <ProjectGallery project={project} />
      <RelatedProjectsHeading projects={related} />
    </>
  );
}
