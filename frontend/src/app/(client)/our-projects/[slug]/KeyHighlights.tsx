import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import type { ProjectHighlightItem } from "@/shared/constants/ourprojecttypes";
import { ProjectSectionDivider } from "./ProjectDetailSection";

const GRID_COLUMNS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export default function KeyHighlights({
  items,
  heading = "Key Highlights",
}: {
  items: ProjectHighlightItem[];
  heading?: string;
}) {
  if (items.length === 0) return null;

  const gridColsClass = GRID_COLUMNS[items.length] ?? GRID_COLUMNS[4];

  return (
    <>
      <ProjectSectionDivider />
      <section
        aria-labelledby="key-highlights-heading"
        className="flex w-full justify-center bg-white"
      >
        <div className="w-full max-w-[2200px] px-6 pt-8 pb-12 md:px-12 md:pt-12 md:pb-14 lg:px-16 lg:pt-14 xl:px-28 xl:pt-16 xl:pb-18">
        <Typography
          variant="heading-8"
          as="h2"
          id="key-highlights-heading"
          className="text-center text-[#201A19] md:text-left"
        >
          {heading}
        </Typography>

        <dl className={cn("mt-6 grid gap-5 md:mt-8 lg:gap-6", gridColsClass)}>
          {items.map((item) => (
            <div
              key={item.label}
              className="row-span-2 grid grid-rows-subgrid justify-items-center gap-y-2 border-t-2 border-[#6B1720] bg-[#F8F4F1] px-6 py-7 text-center max-sm:mx-auto max-sm:w-full max-sm:max-w-[20rem] md:justify-items-start md:text-left lg:px-7 lg:py-8 xl:px-8 xl:py-9"
            >
              <Typography
                variant="body-1"
                as="dt"
                className="col-start-1 row-start-2 font-55-roman leading-[1.333] text-[#554843]"
              >
                {item.label}
              </Typography>
              <Typography
                variant="heading-7"
                as="dd"
                className="col-start-1 row-start-1 text-[#6B1720]"
              >
                {item.value}
              </Typography>
            </div>
          ))}
        </dl>
      </div>
    </section>
    </>
  );
}
