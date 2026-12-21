import { Typography } from "@/lib/Typography";
import type { ProjectDetailItem } from "@/shared/constants/ourprojecttypes";
import ProjectDetailSection, { ProjectSectionDivider } from "./ProjectDetailSection";

const ROW_GRID_CLASS =
  "mx-auto grid w-full max-w-sm grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-baseline gap-4 px-4 py-3.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6 sm:px-0 sm:py-5 md:max-w-none md:grid-cols-[minmax(12rem,0.9fr)_minmax(0,2fr)] md:px-6";

export default function ProjectInsights({
  items,
  heading = "Project Insights",
  headingId = "project-insights-heading",
}: {
  items?: ProjectDetailItem[];
  heading?: string;
  headingId?: string;
}) {
  if (!items || items.length === 0) return null;

  return (
    <>
      <ProjectSectionDivider />
      <ProjectDetailSection
        heading={heading}
        headingId={headingId}
      >
        <Typography
          variant="heading-5"
          as="h3"
          className="text-center font-65-medium leading-[1.333] tracking-[-0.013em] text-[#201A19] md:text-left"
        >
          Work Quantities
        </Typography>

        <div
          role="table"
          aria-label="Work Quantities"
          className="mt-4 w-full text-left md:mt-5"
        >
          <div role="rowgroup">
            <div role="row" className="w-full bg-[#321015]">
              <div className={ROW_GRID_CLASS}>
                <Typography
                  variant="body-1"
                  as="div"
                  role="columnheader"
                  className="font-65-medium leading-[1.333] text-[#FFF8F5]"
                >
                  Work item
                </Typography>
                <Typography
                  variant="body-1"
                  as="div"
                  role="columnheader"
                  className="font-55-roman leading-[1.333] text-[#FFF8F5]"
                >
                  Quantity
                </Typography>
              </div>
            </div>
          </div>

          <div role="rowgroup">
            {items.map((item) => (
              <div
                key={item.label}
                role="row"
                className="w-full odd:bg-[#F8F4F1] even:bg-white"
              >
                <div className={ROW_GRID_CLASS}>
                  <Typography
                    variant="body-1"
                    as="div"
                    role="rowheader"
                    className="font-65-medium leading-[1.333] text-[#201A19]"
                  >
                    {item.label}
                  </Typography>
                  <Typography
                    variant="body-1"
                    as="div"
                    role="cell"
                    className="font-55-roman leading-[1.333] text-[#554843]"
                  >
                    {item.value}
                  </Typography>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ProjectDetailSection>
    </>
  );
}
