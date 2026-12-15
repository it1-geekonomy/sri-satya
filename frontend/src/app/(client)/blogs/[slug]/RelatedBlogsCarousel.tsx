"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import CarouselPagination from "@/shared/components/carousel-pagination/CarouselPagination";

function getPageStep(carousel: HTMLDivElement) {
  return carousel.clientWidth + (parseFloat(getComputedStyle(carousel).columnGap) || 0);
}

// Match the existing blog grid: one card on mobile, two on tablet, three on desktop.
function getCardsPerPage() {
  return window.matchMedia("(min-width: 1280px)").matches
    ? 3
    : window.matchMedia("(min-width: 640px)").matches ? 2 : 1;
}

function subscribeToLayout(onChange: () => void) {
  const queries = ["(min-width: 640px)", "(min-width: 1280px)"].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

export default function RelatedBlogsCarousel({ children }: { children: ReactNode[] }) {
  const cardsPerPage = useSyncExternalStore(subscribeToLayout, getCardsPerPage, () => 1);
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselId = useId();
  const [pageIndex, setPageIndex] = useState(0);
  const pageCount = Math.ceil(children.length / cardsPerPage);
  const page = Math.min(pageIndex, Math.max(0, pageCount - 1));
  const groups = Array.from({ length: pageCount }, (_, index) =>
    children.slice(index * cardsPerPage, (index + 1) * cardsPerPage),
  );

  const updatePage = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel?.clientWidth) return;

    setPageIndex(Math.max(0, Math.min(pageCount - 1, Math.round(carousel.scrollLeft / getPageStep(carousel)))));
  }, [pageCount]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const observer = new ResizeObserver(updatePage);
    observer.observe(carousel);
    updatePage();
    return () => observer.disconnect();
  }, [updatePage]);

  const changePage = (nextPage: number) => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    carousel.scrollTo({ left: nextPage * getPageStep(carousel), behavior });
    document.getElementById("explore-insights")?.scrollIntoView({ behavior, block: "start" });
  };

  if (children.length === 0) return null;

  return (
    <div className="flex min-w-0 flex-col gap-6 pt-3 text-[#171717] md:pt-5 lg:pt-10">
      <div
        ref={carouselRef}
        id={carouselId}
        role="region"
        aria-roledescription="carousel"
        aria-label="Explore insights"
        tabIndex={0}
        onScroll={updatePage}
        className="flex w-full snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scrollbar-none focus-visible:outline-2 focus-visible:outline-offset-4 sm:overflow-x-hidden sm:overscroll-x-auto lg:gap-8 2xl:gap-13"
      >
        {groups.map((cards, index) => (
          <ul
            key={index}
            style={{ gridTemplateColumns: `repeat(${cardsPerPage}, minmax(0, 1fr))` }}
            className="grid w-full min-w-0 shrink-0 snap-start snap-always gap-6 lg:gap-8 2xl:gap-13"
          >
            {cards.map((card, cardIndex) => (
              <li key={cardIndex} className="min-w-0">{card}</li>
            ))}
          </ul>
        ))}
      </div>

      <CarouselPagination
        label="Explore insights pagination"
        itemLabel="insights"
        controlsId={carouselId}
        current={page}
        total={pageCount}
        onChange={changePage}
      />
    </div>
  );
}
