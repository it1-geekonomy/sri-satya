import { Typography } from "@/lib/Typography";

const ARROW_BUTTON_CLASSES =
  "flex size-8 shrink-0 cursor-pointer items-center justify-center bg-black text-[14px] leading-none text-white transition-colors duration-200 hover:bg-[#6B1720] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F] disabled:cursor-not-allowed disabled:bg-[#BFBFBF] disabled:hover:bg-[#BFBFBF] sm:size-[clamp(36px,2.8vw,44px)] sm:text-[clamp(16px,1.2vw,20px)]";

const PAGE_BUTTON_BASE =
  "relative flex h-8 min-w-[21px] cursor-pointer items-center justify-center px-1 text-[12.5px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D12D3F] after:absolute after:bottom-1 after:left-1/2 after:h-[2px] after:-translate-x-1/2 after:rounded-full after:bg-[#6B1720] after:transition-all after:duration-200 sm:h-[clamp(36px,2.8vw,44px)] sm:min-w-[clamp(28px,2.2vw,36px)] sm:px-1.5 sm:text-[clamp(13px,1vw,15px)] sm:after:bottom-1.5";

type PageToken = number | { id: string };

/**
 * Builds pagination tokens with automatic midpoint anchors for any large gap:
 * - <= 6 pages: [1, ..., total]
 * - near start (1..3): 1 2 3 ... mid ... total
 * - middle (e.g. 29 of 58): 1 ... 14 ... 28 29 30 ... 44 ... 58
 * - near end (total-2..total): 1 ... mid ... total-2 total-1 total
 */
function getPageTokens(currentPage: number, total: number): PageToken[] {
  if (total <= 6) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const anchors = new Set<number>([1, total]);
  if (currentPage <= 2) {
    anchors.add(2);
    anchors.add(3);
  } else if (currentPage >= total - 1) {
    anchors.add(total - 2);
    anchors.add(total - 1);
  } else {
    anchors.add(currentPage - 1);
    anchors.add(currentPage);
    anchors.add(currentPage + 1);
  }

  const sorted = Array.from(anchors).sort((a, b) => a - b);
  const tokens: PageToken[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const num = sorted[i];
    if (i > 0) {
      const prev = sorted[i - 1];
      const gap = num - prev;
      if (gap >= 10) {
        const mid = Math.floor((prev + num) / 2);
        tokens.push({ id: `ellipsis-${prev}-${mid}` }, mid, { id: `ellipsis-${mid}-${num}` });
      } else if (gap === 2) {
        tokens.push(prev + 1);
      } else if (gap > 2) {
        tokens.push({ id: `ellipsis-${prev}-${num}` });
      }
    }
    tokens.push(num);
  }

  return tokens;
}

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
  if (total <= 1) return <div aria-hidden="true" className="h-3 sm:h-4" />;

  const currentPage = Math.min(Math.max(current + 1, 1), total);
  const tokens = getPageTokens(currentPage, total);

  return (
    <nav aria-label={label} className="flex flex-nowrap items-center justify-center gap-1.5 sm:gap-2.5">
      <button
        type="button"
        aria-label={`Previous ${itemLabel}`}
        aria-controls={controlsId}
        disabled={current <= 0}
        onClick={() => onChange(current - 1)}
        className={ARROW_BUTTON_CLASSES}
      >
        <span aria-hidden="true">←</span>
      </button>

      <div className="flex items-center gap-0.5 sm:gap-1.5">
        {tokens.map((token) =>
          typeof token === "number" ? (
            <button
              key={token}
              type="button"
              aria-label={`Go to ${itemLabel} ${token}`}
              aria-controls={controlsId}
              aria-current={token === currentPage ? "page" : undefined}
              onClick={() => onChange(token - 1)}
              className={`${PAGE_BUTTON_BASE} ${
                token === currentPage
                  ? "font-65-medium text-[#6B1720] after:w-3.5 after:opacity-100 sm:after:w-4"
                  : "font-55-roman text-[#393431] hover:text-[#6B1720] after:w-0 after:opacity-0"
              }`}
            >
              {token}
            </button>
          ) : (
            <Typography
              key={token.id}
              as="span"
              variant="caption-1"
              aria-hidden="true"
              className="flex h-8 items-center px-0.5 text-[12.5px] font-55-roman text-[#737373] select-none sm:h-[clamp(36px,2.8vw,44px)] sm:px-1 sm:text-[13px]"
            >
              ...
            </Typography>
          ),
        )}
      </div>

      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {counterLabel} {current + 1} of {total}
      </span>

      <button
        type="button"
        aria-label={`Next ${itemLabel}`}
        aria-controls={controlsId}
        disabled={current >= total - 1}
        onClick={() => onChange(current + 1)}
        className={ARROW_BUTTON_CLASSES}
      >
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
