import { Typography } from "@/lib/Typography";
import type { ProjectDetailItem } from "@/shared/constants/ourprojecttypes";
import ProjectDetailSection, { ProjectSectionDivider } from "./ProjectDetailSection";

export default function ProjectDetails({
  items,
  heading = "Project Details",
  headingId = "project-details-heading",
}: {
  items: ProjectDetailItem[];
  heading?: string;
  headingId?: string;
}) {
  if (items.length === 0) return null;

  return (
    <>
      <ProjectSectionDivider />
      <ProjectDetailSection
        heading={heading}
        headingId={headingId}
      >
        <div className="w-full overflow-x-auto overscroll-x-contain scrollbar-none text-left">
          <dl className="min-w-max w-full md:min-w-0">
            {items.map((item) => (
              <div
                key={item.label}
                className="w-full odd:bg-[#F8F4F1] even:bg-white"
              >
                <div className="grid w-full grid-cols-[12rem_max-content] items-baseline gap-6 px-5 py-4 sm:px-6 sm:py-5 md:grid-cols-[minmax(12rem,0.9fr)_minmax(0,2fr)]">
                  <Typography
                    variant="body-1"
                    as="dt"
                    className="font-65-medium leading-[1.333] text-[#201A19]"
                  >
                    {item.label}
                  </Typography>
                  <Typography
                    variant="body-1"
                    as="dd"
                    className="font-55-roman leading-[1.333] text-[#554843]"
                  >
                    {item.value}
                  </Typography>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </ProjectDetailSection>
    </>
  );
}
