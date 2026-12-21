import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { LoadMoreFooter } from "@/shared/components/load-more/LoadMoreFooter";
import { Reveal } from "@/shared/components/reveal/Reveal";
import type { ProjectSummary } from "../types";
import { ProjectCard } from "./ProjectCard";
import { ProjectCardSkeleton } from "./ProjectCardSkeleton";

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

/** Same grid for real cards and skeletons: 1 per row, 2 from md. */
const GRID = "grid gap-x-7 gap-y-8 md:grid-cols-2 lg:gap-y-12 2xl:gap-y-15";

/**
 * One row of skeleton cards while projects load: 1 on phones, 2 from md (exactly one row).
 * `withGap` = it sits under existing cards, so it gets the same space as between card rows.
 */
function SkeletonRow({ withGap }: { withGap: boolean }) {
  return (
    <ul className={withGap ? `${GRID} mt-8 lg:mt-12 2xl:mt-15` : GRID}>
      <li>
        <ProjectCardSkeleton />
      </li>
      <li className="hidden md:block">
        <ProjectCardSkeleton />
      </li>
    </ul>
  );
}

/**
 * Figma: Our Projects → "WORK" section (Frame 210) — 2 cards per row on desktop, "Load more" below.
 * While loading: a row of skeleton cards. Each card fades in as it scrolls into view.
 */
export function ProjectsGrid({ eyebrow, projects, ...paging }: ProjectsGridProps) {
  return (
    <section aria-label="Our projects" className="bg-[#ffffff]">
      <Container className="pt-12 pb-16 lg:pt-16 2xl:pt-18 2xl:pb-18">
        <SectionEyebrow textCase="uppercase" className="justify-center md:justify-start">{eyebrow}</SectionEyebrow>

        <div className="mt-8 lg:mt-12 2xl:mt-16">
          {projects.length > 0 && (
            <ul className={GRID}>
              {projects.map((project, index) => (
                <li key={project.slug}>
                  <Reveal index={index % 2}>
                    <ProjectCard project={project} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}

          <LoadMoreFooter {...paging} waitForScroll loadingIndicator={<SkeletonRow withGap={projects.length > 0} />} />
        </div>
      </Container>
    </section>
  );
}
