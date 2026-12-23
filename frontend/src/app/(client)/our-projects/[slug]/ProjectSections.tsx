import { Fragment } from "react";
import { Typography } from "@/lib/Typography";
import type { ProjectSectionItem } from "@/shared/constants/ourprojecttypes";
import ProjectDetailSection, { ProjectSectionDivider } from "./ProjectDetailSection";
import ProjectDetails from "./ProjectDetails";
import ProjectInsights from "./ProjectInsights";
import KeyHighlights from "./KeyHighlights";

export default function ProjectSections({
  sections,
}: {
  sections?: ProjectSectionItem[];
}) {
  if (!sections || sections.length === 0) return null;

  const hasContracts = sections.some((section) => /\bcontract\s+\d+/i.test(section.title));

  return (
    <>
      {sections.map((section, idx) => {
        const key = `${section.type}-${section.title}-${idx}`;

        if (section.type === "table") {
          const isInsights =
            section.title.toLowerCase().includes("insight") ||
            section.title.toLowerCase().includes("quantit");

          return isInsights ? (
            <ProjectInsights
              key={key}
              heading={section.title || "Project Insights"}
              headingId={`project-insights-${idx}`}
              items={section.rows}
            />
          ) : (
            <ProjectDetails
              key={key}
              heading={section.title || "Project Details"}
              headingId={`project-details-${idx}`}
              items={section.rows}
            />
          );
        }

        if (section.type === "highlights") {
          return (
            <KeyHighlights
              key={key}
              heading={section.title || "Key Highlights"}
              items={section.items}
            />
          );
        }

        return (
          <Fragment key={key}>
            {!hasContracts && <ProjectSectionDivider />}
            <ProjectDetailSection
              heading={section.title}
              headingId={`project-section-${idx}`}
            >
              <Typography
                variant="body-1"
                className="font-55-roman whitespace-pre-line text-left text-[#554843]"
              >
                {section.content}
              </Typography>
            </ProjectDetailSection>
          </Fragment>
        );
      })}
    </>
  );
}
