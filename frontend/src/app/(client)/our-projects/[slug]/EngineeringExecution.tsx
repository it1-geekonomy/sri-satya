import { Typography } from "@/lib/Typography";
import ProjectDetailSection, { ProjectSectionDivider } from "./ProjectDetailSection";

export default function EngineeringExecution({
  description,
}: {
  description?: string;
}) {
  if (!description) return null;

  return (
    <>
      <ProjectSectionDivider />
      <ProjectDetailSection
        heading="Engineering & Execution"
        headingId="engineering-execution-heading"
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
