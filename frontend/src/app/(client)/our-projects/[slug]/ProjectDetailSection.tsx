import type { ReactNode } from "react";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";

type ProjectDetailSectionProps = {
  heading: string;
  headingId: string;
  ariaLabelledBy?: string;
  headingClassName?: string;
  className?: string;
  children: ReactNode;
};

export function ProjectSectionDivider() {
  return (
    <div aria-hidden="true" className="flex w-full justify-center bg-white">
      <div className="w-full max-w-[2200px] px-6 md:px-12 lg:px-16 xl:px-28">
        <div className="h-px w-full bg-[#E7DFDA]" />
      </div>
    </div>
  );
}

/**
 * Shared two-column section row for structured project inner pages.
 */
export default function ProjectDetailSection({
  heading,
  headingId,
  ariaLabelledBy,
  headingClassName,
  className,
  children,
}: ProjectDetailSectionProps) {
  return (
    <section
      aria-labelledby={ariaLabelledBy ?? headingId}
      className={cn("flex w-full justify-center bg-white", className)}
    >
      <div className="w-full max-w-[2200px] px-6 md:px-12 lg:px-16 xl:px-28">
        <div className="grid grid-cols-1 gap-6 py-8 text-center md:gap-8 md:py-12 md:text-left lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2.7fr)] lg:items-start lg:gap-12 lg:py-14 xl:py-16">
          <Typography
            variant="heading-8"
            as="h2"
            id={headingId}
            className={cn("text-[#201A19]", headingClassName)}
          >
            {heading}
          </Typography>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </section>
  );
}
