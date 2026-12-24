"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import SwipeCarousel from "@/shared/components/carousel-pagination/SwipeCarousel";

// Match the existing blog grid: one card on mobile, two on tablet, three on desktop.
function getCardsPerPage() {
  return window.matchMedia("(min-width: 1280px)").matches
    ? 3
    : window.matchMedia("(min-width: 640px)").matches
      ? 2
      : 1;
}

function subscribeToLayout(onChange: () => void) {
  const queries = ["(min-width: 640px)", "(min-width: 1280px)"].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

export default function RelatedBlogsCarousel({ children }: { children: ReactNode[] }) {
  const cardsPerPage = useSyncExternalStore(subscribeToLayout, getCardsPerPage, () => 1);

  if (children.length === 0) return null;

  const pageCount = Math.ceil(children.length / cardsPerPage);
  const groups = Array.from({ length: pageCount }, (_, index) =>
    children.slice(index * cardsPerPage, (index + 1) * cardsPerPage),
  );

  return (
    <SwipeCarousel
      ariaLabel="Explore insights"
      paginationLabel="Explore insights pagination"
      itemLabel="insights"
      scrollIntoViewId="explore-insights"
      className="flex min-w-0 flex-col gap-6 pt-3 text-[#171717] md:pt-5 lg:pt-10"
      trackClassName="gap-6 lg:gap-8 2xl:gap-13"
      paginationClassName={pageCount <= 1 ? "hidden" : undefined}
      initialPageCount={pageCount}
    >
      {groups.map((cards, index) => (
        <ul
          key={index}
          style={{ gridTemplateColumns: `repeat(${cardsPerPage}, minmax(0, 1fr))` }}
          className="grid w-full min-w-0 shrink-0 snap-start snap-always gap-6 lg:gap-8 2xl:gap-13"
        >
          {cards.map((card, cardIndex) => (
            <li key={cardIndex} className="min-w-0">
              {card}
            </li>
          ))}
        </ul>
      ))}
    </SwipeCarousel>
  );
}
