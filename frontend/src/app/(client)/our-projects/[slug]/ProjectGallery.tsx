import type { Project } from "@/shared/constants/ourprojecttypes";
import { Typography } from "@/lib/Typography";
import ProjectGalleryPages from "./ProjectGalleryPages";

export default function ProjectGallery({ project }: { project: Project }) {
  if (project.gallery.length === 0) return null;

  return (
    <section
      aria-label={`${project.title} gallery`}
      className="flex w-full justify-center"
    >
      <div className="flex w-full max-w-[2200px] flex-col bg-white px-6 pt-3 pb-10 sm:pb-15 text-[#171717] md:px-12 lg:pt-8  lg:px-16 xl:px-28">
        <header id="project-media" className="flex scroll-mt-27.25 flex-col gap-1.5 md:gap-1 max-md:items-center max-md:text-center">
          <div className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 sm:size-3.75 bg-[#6B1720]" />
            <Typography variant="label-2" className="leading-none font-normal">
              Media
            </Typography>
          </div>
          <Typography variant="heading-1" as="h2" className="uppercase">
            Project Gallery
          </Typography>
          {project.galleryNote && (
            <Typography
              variant="label-1"
              as="p"
              className="pt-1 leading-snug tracking-[0.24em] text-black sm:leading-none"
            >
              {project.galleryNote}
            </Typography>
          )}
        </header>
        <ProjectGalleryPages
          key={project.slug}
          images={project.gallery}
          title={project.title}
        />
      </div>
    </section>
  );
}
