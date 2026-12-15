import { Fragment } from "react";
import { Typography } from "@/lib/Typography";

const ARROW_BUTTON_CLASSES =
  "flex size-[clamp(36px,2.8vw,44px)] items-center justify-center bg-black text-[clamp(16px,1.2vw,20px)] leading-none text-white transition-colors duration-200 hover:bg-[#6B1720] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F] disabled:cursor-not-allowed disabled:bg-[#BFBFBF] disabled:hover:bg-[#BFBFBF]";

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
    <nav aria-label={label} className="flex items-center justify-center gap-3">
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
            className={ARROW_BUTTON_CLASSES}
          >
            <span aria-hidden="true">{direction === -1 ? "←" : "→"}</span>
          </button>
        </Fragment>
      ))}
    </nav>
  );
}
