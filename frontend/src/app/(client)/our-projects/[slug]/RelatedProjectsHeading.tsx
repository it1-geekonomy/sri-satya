import type { Project } from "@/shared/constants/ourprojecttypes";
import type { PageMeta } from "@/lib/api";
import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import RelatedProjectsCarousel from "./RelatedProjectsCarousel";

export default function RelatedProjectsHeading({
  projects, slug, meta,
}: {
  projects: Project[];
  slug: string;
  meta: PageMeta;
}) {
  if (projects.length === 0) return null;

  return (
    <section
      id="similar-projects"
      aria-labelledby="similar-projects-title"
      className="flex w-full scroll-mt-26 justify-center bg-white"
    >
      <Container className="flex max-w-[2200px] flex-col pb-8 md:pb-16 xl:px-28">
        <header className="flex flex-col gap-1.5 max-md:items-center max-md:text-center md:gap-1">
          <div className="flex items-center gap-1">
            <span aria-hidden="true" className="size-2.5 bg-[#6B1720] sm:size-3.75" />
            <Typography variant="label-2" className="leading-none font-normal text-black">
              Related
            </Typography>
          </div>
          <Typography
            variant="heading-1"
            as="h2"
            id="similar-projects-title"
            className="uppercase text-black"
          >
            Similar Projects
          </Typography>
        </header>
        <RelatedProjectsCarousel slug={slug} initialProjects={projects} initialMeta={meta} />
      </Container>
    </section>
  );
}
