"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type BlogCarouselProps = {
  label: string;
  children: ReactNode;
};

const ARROW_BASE =
  "flex size-[clamp(36px,2.8vw,44px)] items-center justify-center bg-black text-[clamp(16px,1.2vw,20px)] leading-none text-white transition-colors duration-200 hover:bg-[#6B1720] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F] disabled:cursor-not-allowed disabled:bg-[#BFBFBF] disabled:hover:bg-[#BFBFBF]";

export default function BlogCarousel({ label, children }: BlogCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ canPrev: false, canNext: false });

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const canPrev = el.scrollLeft > 1;
    const canNext = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;

    // Returning the same object skips re-renders while scrolling mid-track.
    setEdges((prev) => (prev.canPrev === canPrev && prev.canNext === canNext ? prev : { canPrev, canNext }));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    updateEdges();
    el.addEventListener("scroll", updateEdges, { passive: true });

    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", updateEdges);
      observer.disconnect();
    };
  }, [updateEdges]);

  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;

    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory [--gap:1rem] gap-[var(--gap)] overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:[--gap:1.5rem] [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <li className="shrink-0 basis-full snap-start snap-always md:basis-[calc((100%-var(--gap))/2)]">{child}</li>
        ))}
      </ul>

      <div className="mt-[clamp(24px,2.4vw,40px)] flex items-center justify-center gap-3">
        <button type="button" aria-label="Previous posts" disabled={!edges.canPrev} onClick={() => scrollByCard(-1)} className={ARROW_BASE}>
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" aria-label="Next posts" disabled={!edges.canNext} onClick={() => scrollByCard(1)} className={ARROW_BASE}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}