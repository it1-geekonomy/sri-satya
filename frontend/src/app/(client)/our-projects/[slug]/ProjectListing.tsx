import { Typography } from "@/lib/Typography";
import ProjectDetailSection, { ProjectSectionDivider } from "./ProjectDetailSection";

export default function ProjectListing({
  description,
}: {
  description: string;
}) {
  return (
    <>
      <ProjectSectionDivider />
      <ProjectDetailSection
        heading="Project Listing"
        headingId="project-listing-heading"
      >
        <Typography
          variant="body-1"
          className="font-55-roman text-[#554843]"
        >
          {description}
        </Typography>
      </ProjectDetailSection>
    </>
  );
}
