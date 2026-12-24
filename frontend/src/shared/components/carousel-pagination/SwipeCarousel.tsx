"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type TouchEvent } from "react";
import CarouselPagination from "./CarouselPagination";

const SWIPE_THRESHOLD_PX = 35;

function getPageStep(carousel: HTMLDivElement) {
  return carousel.getBoundingClientRect().width + (parseFloat(getComputedStyle(carousel).columnGap) || 0);
}

type SwipeCarouselProps = {
  ariaLabel: string;
  paginationLabel: string;
  itemLabel: string;
  counterLabel?: "Page" | "Image";
  scrollIntoViewId?: string;
  className?: string;
  trackClassName?: string;
  paginationClassName?: string;
  initialPage?: number;
  initialPageCount?: number;
  onPageChange?: (page: number) => void;
  onSwipeIntent?: (delta: -1 | 1) => void;
  children: ReactNode;
};

export default function SwipeCarousel({
  ariaLabel,
  paginationLabel,
  itemLabel,
  counterLabel,
  scrollIntoViewId,
  className = "flex min-w-0 flex-col",
  trackClassName = "gap-7",
  paginationClassName,
  initialPage = 0,
  initialPageCount = 1,
  onPageChange,
  onSwipeIntent,
  children,
}: SwipeCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const targetPageRef = useRef<number | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startPage: number;
    step: number;
    axis: "x" | "y" | null;
    intentDelta: -1 | 1 | null;
  } | null>(null);
  const carouselId = useId();
  const [{ page, pageCount }, setPagination] = useState({ page: initialPage, pageCount: initialPageCount });

  const updatePagination = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel?.clientWidth || dragRef.current?.axis === "x") return;

    const step = getPageStep(carousel);
    const count = Math.max(1, Math.round((carousel.scrollWidth - carousel.clientWidth) / step) + 1);
    const current = Math.max(0, Math.min(count - 1, Math.round(carousel.scrollLeft / step)));

    if (targetPageRef.current !== null) {
      if (current === targetPageRef.current) {
        targetPageRef.current = null;
      } else {
        setPagination((prev) => (prev.pageCount === count ? prev : { page: prev.page, pageCount: count }));
        return;
      }
    }

    setPagination((prev) =>
      prev.page === current && prev.pageCount === count ? prev : { page: current, pageCount: count },
    );
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    if (initialPage > 0 && carousel.clientWidth) {
      carousel.scrollLeft = initialPage * getPageStep(carousel);
    }

    const observer = new ResizeObserver(updatePagination);
    observer.observe(carousel);
    updatePagination();
    return () => observer.disconnect();
  }, [updatePagination, initialPage, children]);

  const scrollToPage = useCallback((nextPage: number) => {
    const carousel = carouselRef.current;
    if (!carousel) return null;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    targetPageRef.current = behavior === "smooth" ? nextPage : null;
    setPagination((prev) => (prev.page === nextPage ? prev : { ...prev, page: nextPage }));
    onPageChange?.(nextPage);
    carousel.scrollTo({
      left: nextPage === pageCount - 1 ? carousel.scrollWidth : nextPage * getPageStep(carousel),
      behavior,
    });
    return behavior;
  }, [onPageChange, pageCount]);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    const carousel = carouselRef.current;
    if (!touch || !carousel) return;

    targetPageRef.current = null;
    dragRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startPage: page,
      step: getPageStep(carousel),
      axis: null,
      intentDelta: null,
    };
  };

  const onTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const touch = event.touches[0];
    const carousel = carouselRef.current;
    if (!drag || !touch || !carousel) return;

    const dx = touch.clientX - drag.startX;
    const dy = touch.clientY - drag.startY;
    if (drag.axis === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      drag.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }
    if (drag.axis !== "x") return;

    const delta: -1 | 1 = dx < 0 ? 1 : -1;
    if (drag.intentDelta !== delta) {
      drag.intentDelta = delta;
      onSwipeIntent?.(delta);
    }

    const minLeft = Math.max(0, drag.startPage - 1) * drag.step;
    const maxLeft = Math.min(pageCount - 1, drag.startPage + 1) * drag.step;
    carousel.scrollLeft = Math.max(minLeft, Math.min(maxLeft, drag.startPage * drag.step - dx));
  };

  const finishSwipe = (clientX?: number) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.axis !== "x") return;

    const dx = clientX !== undefined ? clientX - drag.startX : 0;
    let nextPage = drag.startPage;
    if (dx <= -SWIPE_THRESHOLD_PX) {
      nextPage = Math.min(pageCount - 1, drag.startPage + 1);
    } else if (dx >= SWIPE_THRESHOLD_PX) {
      nextPage = Math.max(0, drag.startPage - 1);
    }
    scrollToPage(nextPage);
  };

  const changePage = (nextPage: number) => {
    const behavior = scrollToPage(nextPage);
    if (!behavior || !scrollIntoViewId) return;

    document.getElementById(scrollIntoViewId)?.scrollIntoView({
      behavior,
      block: "start",
    });
  };

  const pagination = (
    <CarouselPagination
      label={paginationLabel}
      itemLabel={itemLabel}
      counterLabel={counterLabel}
      controlsId={carouselId}
      current={page}
      total={pageCount}
      onChange={changePage}
    />
  );

  return (
    <div className={className}>
      <div
        ref={carouselRef}
        id={carouselId}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onScroll={updatePagination}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={(event) => finishSwipe(event.changedTouches[0]?.clientX)}
        onTouchCancel={() => finishSwipe()}
        className={`flex w-full touch-pan-y overflow-x-hidden scrollbar-none focus-visible:outline-2 focus-visible:outline-offset-4 ${trackClassName}`}
      >
        {children}
      </div>

      {paginationClassName ? <div className={paginationClassName}>{pagination}</div> : pagination}
    </div>
  );
}
