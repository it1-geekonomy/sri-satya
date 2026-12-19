"use client";

import { useEffect, useRef } from "react";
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
  className?: string;
};

/**
 * Footer under a paginated list (from `usePagedList`):
 * "Load more" button → after the first click, an invisible marker auto-loads the next page when it comes
 * within ~400px of the screen (IntersectionObserver). Shows "Loading…" meanwhile and "Try again" if a load fails.
 */
export function LoadMoreFooter({ hasMore, loading, failed, autoLoad, onLoadMore, onRetry, className }: LoadMoreFooterProps) {
  const markerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const marker = markerRef.current;
    if (!autoLoad || !hasMore || loading || failed || !marker) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onLoadMore();
      },
      { rootMargin: "0px 0px 400px 0px" },
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [autoLoad, hasMore, loading, failed, onLoadMore]);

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
      {autoLoad && hasMore && <div ref={markerRef} aria-hidden />}
      {/* Live region stays in the page so screen readers hear "Loading…"; no spacing once the list is complete. */}
      <div className={content ? (className ?? "mt-10 flex justify-center lg:mt-12 2xl:mt-14") : undefined} aria-live="polite">
        {content}
      </div>
    </>
  );
}
