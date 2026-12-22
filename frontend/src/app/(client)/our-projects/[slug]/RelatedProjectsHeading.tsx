import type { Project } from "@/shared/constants/ourprojecttypes";
import { Typography } from "@/lib/Typography";
import { ProjectCard } from "@/domains/projects/components/ProjectCard";
import { Container } from "@/shared/components/container/Container";
import RelatedProjectsCarousel from "./RelatedProjectsCarousel";

export default function RelatedProjectsHeading({
  projects,
}: {
  projects: Project[];
}) {
  if (projects.length === 0) return null;

  return (
    <section
      id="similar-projects"
      aria-labelledby="similar-projects-title"
      className="flex w-full scroll-mt-26 justify-center bg-white"
    >
      <Container className="flex flex-col pb-8 md:pb-16">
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
        <RelatedProjectsCarousel key={projects.map((project) => project.slug).join(",")}>
          {projects.map((project) => (
            <ProjectCard
              key={project.slug}
              project={{
                slug: project.slug,
                title: project.title,
                category: project.services ?? "Construction",
                clientName: project.clientName,
                location: project.location,
                cardImageUrl: project.cardImageUrl || project.heroImage || null,
              }}
            />
          ))}
        </RelatedProjectsCarousel>
      </Container>
    </section>
  );
}
