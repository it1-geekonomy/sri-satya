import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { LoadMoreFooter } from "@/shared/components/load-more/LoadMoreFooter";
import type { ProjectSummary } from "../types";
import { ProjectCard } from "./ProjectCard";

type ProjectsGridProps = {
  eyebrow: string;
  projects: ProjectSummary[];
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  autoLoad: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
};

/**
 * Figma: Our Projects → "WORK" section (Frame 210) — 2 cards per row on desktop.
 * Paging (Load more → auto-load on scroll, Loading…, Try again) comes from the shared LoadMoreFooter.
 */
export function ProjectsGrid({ eyebrow, projects, ...paging }: ProjectsGridProps) {
  return (
    <section aria-label="Our projects" className="bg-[#ffffff]">
      <Container className="pt-12 pb-16 lg:pt-16 2xl:pt-18 2xl:pb-18">
        <SectionEyebrow textCase="uppercase" className="justify-center md:justify-start">{eyebrow}</SectionEyebrow>

        <ul className="mt-8 grid gap-x-7 gap-y-8 lg:mt-12 md:grid-cols-2 lg:gap-y-12 2xl:mt-16 2xl:gap-y-15">
          {projects.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>

        <LoadMoreFooter {...paging} />
      </Container>
    </section>
  );
}
