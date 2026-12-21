import { Typography } from "@/lib/Typography";
import ProjectDetailSection, { ProjectSectionDivider } from "./ProjectDetailSection";

export default function ScopeOfWork({
  description,
}: {
  description?: string;
}) {
  if (!description) return null;

  return (
    <>
      <ProjectSectionDivider />
      <ProjectDetailSection
        heading="Scope of Work"
        headingId="scope-of-work-heading"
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
