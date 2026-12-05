import { Fragment } from "react";
import { Typography } from "@/lib/Typography";

type CarouselPaginationProps = {
  label: string;
  itemLabel: string;
  controlsId: string;
  /** Zero-based page or image index. */
  current: number;
  total: number;
  onChange: (index: number) => void;
  counterLabel?: "Page" | "Image";
};

export default function CarouselPagination({
  label,
  itemLabel,
  controlsId,
  current,
  total,
  onChange,
  counterLabel = "Page",
}: CarouselPaginationProps) {
  return (
    <nav aria-label={label} className="flex items-center justify-center gap-4">
      {([-1, 1] as const).map((direction) => (
        <Fragment key={direction}>
          {direction === 1 && (
            <Typography variant="caption-1" as="span" role="status" aria-live="polite" aria-atomic="true">
              {counterLabel} {current + 1} of {total}
            </Typography>
          )}
          <button
            type="button"
            aria-label={`${direction === -1 ? "Previous" : "Next"} ${itemLabel}`}
            aria-controls={controlsId}
            disabled={direction === -1 ? current <= 0 : current >= total - 1}
            onClick={() => onChange(current + direction)}
            className="flex size-11 items-center justify-center border border-current transition-colors enabled:cursor-pointer enabled:hover:bg-[#171717] enabled:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={direction === -1 ? "size-5 rotate-180" : "size-5"}>
              <path d="M4 12h16m-7-7 7 7-7 7" />
            </svg>
          </button>
        </Fragment>
      ))}
    </nav>
  );
}
