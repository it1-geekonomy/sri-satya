"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Typography } from "@/lib/Typography";
import { ArrowButton } from "@/shared/components/arrow-button/ArrowButton";

type LoadMoreFooterProps = {
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  /** After the first "Load more" click: the next pages load by themselves when scrolled near the end. */
  autoLoad: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
  /**
   * `true` = the next page loads only when the user actually scrolls to the end (one page per scroll, never in a chain).
   * Default `false` = old behaviour (loads whenever the end is within ~400px).
   */
  waitForScroll?: boolean;
  /** Shown while a page loads, instead of the "Loading…" text (e.g. a row of skeleton cards). */
  loadingIndicator?: ReactNode;
  className?: string;
};

/** How close (px) the end of the list must be to the bottom of the screen before the next page loads (waitForScroll). */
const SCROLL_TRIGGER_DISTANCE = 200;

/**
 * Footer under a paginated list (from `usePagedList`):
 * "Load more" button → after the first click, the next pages load by themselves while scrolling.
 * Shows "Loading…" (or `loadingIndicator`) meanwhile and "Try again" if a load fails.
 */
export function LoadMoreFooter({
  hasMore,
  loading,
  failed,
  autoLoad,
  onLoadMore,
  onRetry,
  waitForScroll = false,
  loadingIndicator,
  className,
}: LoadMoreFooterProps) {
  const markerRef = useRef<HTMLDivElement>(null);

  // Old behaviour: load when the marker is within ~400px of the screen (also right after a page loads).
  useEffect(() => {
    const marker = markerRef.current;
    if (waitForScroll || !autoLoad || !hasMore || loading || failed || !marker) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onLoadMore();
      },
      { rootMargin: "0px 0px 400px 0px" },
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [waitForScroll, autoLoad, hasMore, loading, failed, onLoadMore]);

  // waitForScroll: check only when the user scrolls, so a new page never triggers the next one by itself.
  useEffect(() => {
    if (!waitForScroll || !autoLoad || !hasMore || loading || failed) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const marker = markerRef.current;
      if (marker && marker.getBoundingClientRect().top <= window.innerHeight + SCROLL_TRIGGER_DISTANCE) onLoadMore();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [waitForScroll, autoLoad, hasMore, loading, failed, onLoadMore]);

  const marker = autoLoad && hasMore && <div ref={markerRef} aria-hidden />;

  // Custom loading look (e.g. skeleton cards) takes the full width, so it is not centred like the button.
  if (loading && loadingIndicator) {
    return (
      <>
        {marker}
        <div aria-live="polite">
          <span className="sr-only">Loading…</span>
          {loadingIndicator}
        </div>
      </>
    );
  }

  const content = failed ? (
    <ArrowButton onClick={onRetry}>Try again</ArrowButton>
  ) : loading ? (
    <Typography variant="button-1" as="p" className="font-55-roman uppercase text-[#676767]">
      Loading…
    </Typography>
  ) : hasMore && !autoLoad ? (
    <ArrowButton onClick={onLoadMore}>Load more</ArrowButton>
  ) : null;

  return (
    <>
      {marker}
      {/* Live region stays in the page so screen readers hear "Loading…"; no spacing once the list is complete. */}
      <div className={content ? (className ?? "mt-10 flex justify-center lg:mt-12 2xl:mt-14") : undefined} aria-live="polite">
        {content}
      </div>
    </>
  );
}
