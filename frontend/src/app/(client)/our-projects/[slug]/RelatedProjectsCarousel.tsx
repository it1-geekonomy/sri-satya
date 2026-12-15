"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import CarouselPagination from "@/shared/components/carousel-pagination/CarouselPagination";

const CARDS_PER_PAGE = 2;

function getPageStep(carousel: HTMLDivElement) {
  return carousel.clientWidth + (parseFloat(getComputedStyle(carousel).columnGap) || 0);
}

export default function RelatedProjectsCarousel({ children }: { children: ReactNode[] }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselId = useId();
  const [{ page, pageCount }, setPagination] = useState({ page: 0, pageCount: children.length });
  const groups = Array.from({ length: Math.ceil(children.length / CARDS_PER_PAGE) }, (_, index) =>
    children.slice(index * CARDS_PER_PAGE, (index + 1) * CARDS_PER_PAGE),
  );

  const updatePagination = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel?.clientWidth) return;

    // Each page holds one card on mobile and a pair from the md breakpoint.
    const step = getPageStep(carousel);
    const count = Math.max(1, Math.round((carousel.scrollWidth - carousel.clientWidth) / step) + 1);
    const current = Math.max(0, Math.min(count - 1, Math.round(carousel.scrollLeft / step)));
    setPagination((previous) =>
      previous.page === current && previous.pageCount === count
        ? previous
        : { page: current, pageCount: count },
    );
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const observer = new ResizeObserver(updatePagination);
    observer.observe(carousel);
    updatePagination();
    return () => observer.disconnect();
  }, [updatePagination, children.length]);

  const changePage = (nextPage: number) => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    carousel.scrollTo({
      left: nextPage * getPageStep(carousel),
      behavior,
    });
    document.getElementById("similar-projects")?.scrollIntoView({
      behavior,
      block: "start",
    });
  };

  if (children.length === 0) return null;

  return (
    <div className="pt-3 flex min-w-0 flex-col text-[#171717] md:pt-5 lg:pt-10">
      <div
        ref={carouselRef}
        id={carouselId}
        role="region"
        aria-roledescription="carousel"
        aria-label="Similar projects"
        tabIndex={0}
        onScroll={updatePagination}
        className="flex w-full snap-x snap-mandatory gap-7 overflow-x-auto overscroll-x-contain scrollbar-none focus-visible:outline-2 focus-visible:outline-offset-4 sm:overflow-x-hidden sm:overscroll-x-auto"
      >
        {groups.map((cards, index) => (
          <ul key={index} className="contents md:grid md:w-full md:min-w-0 md:shrink-0 md:snap-start md:snap-always md:grid-cols-2 md:gap-7">
            {cards.map((card, cardIndex) => (
              <li key={cardIndex} className="w-full min-w-0 shrink-0 snap-start snap-always md:w-auto md:snap-align-none">
                {card}
              </li>
            ))}
          </ul>
        ))}
      </div>

      <div className="mt-[clamp(24px,2.4vw,40px)]">
        <CarouselPagination
          label="Similar projects pagination"
          itemLabel="similar projects"
          controlsId={carouselId}
          current={page}
          total={pageCount}
          onChange={changePage}
        />
      </div>
    </div>
  );
}
