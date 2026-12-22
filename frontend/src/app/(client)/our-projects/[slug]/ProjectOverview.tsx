import { Fragment } from "react";
import { Typography } from "@/lib/Typography";
import ProjectDetailSection from "./ProjectDetailSection";

type ProjectOverviewProps = {
  title: string;
  metaItems: string[];
  paragraphs: string[];
};

export default function ProjectOverview({
  title,
  metaItems,
  paragraphs,
}: ProjectOverviewProps) {
  return (
    <ProjectDetailSection
      heading="Project Overview"
      headingId="project-overview-heading"
      ariaLabelledBy="project-title"
      headingClassName="lg:pt-2.5 xl:pt-3"
    >
      <header className="flex flex-col">
        <Typography variant="heading-1" as="h1" id="project-title" className="uppercase text-black">
          {title}
        </Typography>
        {metaItems.length > 0 && (
          <Typography
            variant="body-2"
            as="p"
            className="pt-2 flex flex-wrap items-center justify-center gap-x-4.5 gap-y-1 font-65-medium capitalize text-black md:justify-start"
          >
            {metaItems.map((item, index) => (
              <Fragment key={item}>
                {index > 0 && <span aria-hidden="true">/</span>}
                <span>{item}</span>
              </Fragment>
            ))}
          </Typography>
        )}
      </header>

      <div className="mt-6 flex flex-col gap-5 md:mt-8">
        {paragraphs.map((paragraph, index) => (
          <Typography
            key={index}
            variant="body-2"
            className="text-center tracking-normal capitalize text-[#2C2C2C] md:text-justify"
          >
            {paragraph}
          </Typography>
        ))}
      </div>
    </ProjectDetailSection>
  );
}
