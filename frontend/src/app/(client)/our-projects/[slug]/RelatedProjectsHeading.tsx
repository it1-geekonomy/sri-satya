import type { Project } from "@/shared/constants/ourprojecttypes";
import { Typography } from "@/lib/Typography";
import { ProjectCard } from "@/domains/projects/components/ProjectCard";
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
      <div className="flex w-full max-w-[2200px] flex-col px-6 pb-16 md:px-12 lg:px-16 xl:px-28">
        <div className="flex items-center gap-1.5">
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
                cardImageUrl: project.heroImage,
              }}
            />
          ))}
        </RelatedProjectsCarousel>
      </div>
    </section>
  );
}
