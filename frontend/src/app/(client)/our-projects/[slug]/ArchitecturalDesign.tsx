import { Typography } from "@/lib/Typography";
import ProjectDetailSection, { ProjectSectionDivider } from "./ProjectDetailSection";

export default function ArchitecturalDesign({
  description,
}: {
  description: string;
}) {
  return (
    <>
      <ProjectSectionDivider />
      <ProjectDetailSection
        heading="Architectural Design"
        headingId="architectural-design-heading"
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
