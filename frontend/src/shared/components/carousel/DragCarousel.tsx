"use client";

import { Children, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Space between slides (Tailwind scale). Done with padding, not `gap`, so e.g. 3 × 1/3 slides fit exactly. */
const GUTTERS = {
  6: { list: "-mx-3", slide: "px-3" },
  7: { list: "-mx-3.5", slide: "px-3.5" },
} as const;

/** Mouse drag shorter than this (px) goes back to the same card; longer moves exactly one card. */
const ONE_SLIDE_DRAG = 40;

/** The line indicator never shows more bars than this, however many slides there are. */
const MAX_BARS = 4;

type DragCarouselProps = {
  /** One child per slide. */
  children: ReactNode;
  /** Screen-reader name of the row, e.g. "Leadership team". */
  label: string;
  /** Slide width per breakpoint, e.g. "basis-full sm:basis-1/2 lg:basis-1/3". */
  slideClassName: string;
  gutter?: keyof typeof GUTTERS;
  /** `light` = white bars (dark sections), `dark` = dark bars (light sections). */
  tone?: "light" | "dark";
  className?: string;
};

/**
 * One row of slides that moves sideways:
 * - mouse: drag (grab cursor) · touch: swipe · indicator below: thin lines, active one long and solid (click to jump) · keyboard ← → when focused.
 * Slides snap into place; dots hide when everything already fits; respects "reduce motion".
 */
export function DragCarousel({ children, label, slideClassName, gutter = 7, tone = "light", className }: DragCarouselProps) {
  const listRef = useRef<HTMLUListElement>(null);
  // Drag state lives in a ref (not React state) so it changes instantly, without waiting for a re-render.
  const drag = useRef({ startX: 0, startScroll: 0, pending: false, active: false });
  // Clean-up for the glide after the last drag (its "scrollend" listener + backup timer), so it can be cancelled.
  const stopGlide = useRef<(() => void) | null>(null);
  // Bars show how far through the row you are: count = min(stop positions, MAX_BARS); `active` = the current one.
  const [dots, setDots] = useState({ count: 0, active: 0 });
  const slides = Children.toArray(children);
  // Everything already fits (e.g. 4 certificates on desktop) → no dots, no drag cursor.
  const canScroll = dots.count > 1;

  const measure = () => {
    const list = listRef.current;
    const slideWidth = (list?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    if (!list || !slideWidth) return;
    const visible = Math.max(1, Math.round(list.clientWidth / slideWidth));
    const positions = Math.max(0, list.children.length - visible + 1);
    const count = Math.min(positions, MAX_BARS);
    const maxScroll = list.scrollWidth - list.clientWidth;
    const progress = maxScroll > 0 ? list.scrollLeft / maxScroll : 0; // 0 = start, 1 = end
    setDots({ count, active: Math.round(progress * Math.max(count - 1, 0)) });
  };

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [slides.length]);

  // iPhone Safari ignores touch-action: pan-y here and starts its own sideways scroll (flying past cards).
  // For a mostly-sideways finger move, cancel Safari's scroll so only our one-card drag moves the row;
  // up/down moves are left alone, so the page still scrolls. passive: false is needed for preventDefault.
  useEffect(() => {
    const list = listRef.current;
    if (!list || !canScroll) return;
    let startX = 0;
    let startY = 0;
    const onTouchStart = (event: TouchEvent) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    };
    const onTouchMove = (event: TouchEvent) => {
      const dx = Math.abs(event.touches[0].clientX - startX);
      const dy = Math.abs(event.touches[0].clientY - startY);
      if (dx > dy && event.cancelable) event.preventDefault();
    };
    list.addEventListener("touchstart", onTouchStart, { passive: true });
    list.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      list.removeEventListener("touchstart", onTouchStart);
      list.removeEventListener("touchmove", onTouchMove);
    };
  }, [canScroll]);

  const behavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  // Bar click: jump to that part of the row (snap then lines it up on a slide).
  const scrollToDot = (index: number) => {
    const list = listRef.current;
    if (!list || dots.count < 2) return;
    const maxScroll = list.scrollWidth - list.clientWidth;
    list.scrollTo({ left: (index / (dots.count - 1)) * maxScroll, behavior: behavior() });
  };

  // Drag with mouse, finger or pen — all handled here so every drag moves exactly one card.
  // (The row has touch-action: pan-y, so the browser still scrolls the PAGE up/down, but sideways moves come here.)
  // The drag only starts after the pointer moves a few px, so a plain click / tap still reaches buttons inside slides.
  const startDrag = (event: PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    if (!canScroll || event.button !== 0 || !list) return;
    drag.current = { startX: event.clientX, startScroll: list.scrollLeft, pending: true, active: false };
  };

  // Cancel what is left of the previous drag: its glide (freeze the row where it is now)
  // and its timer/listener that would turn snap back on in the middle of this new drag.
  const cancelGlide = (list: HTMLUListElement) => {
    stopGlide.current?.();
    stopGlide.current = null;
    list.scrollTo({ left: list.scrollLeft, behavior: "auto" }); // "auto" = jump (no smooth CSS here) → stops the glide
  };

  const moveDrag = (event: PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    if (!list) return;
    // Button released outside the row → cancel a drag that never started.
    if (drag.current.pending && (event.buttons & 1) === 0) {
      drag.current.pending = false;
      return;
    }
    const distance = event.clientX - drag.current.startX;
    if (drag.current.pending && Math.abs(distance) > 5) {
      drag.current.pending = false;
      drag.current.active = true;
      cancelGlide(list);
      // Start from where the row really is now (it may still have been gliding when the mouse went down).
      drag.current.startX = event.clientX;
      drag.current.startScroll = list.scrollLeft;
      list.setPointerCapture(event.pointerId);
      // Snap off + grabbing cursor right now (CSS reads this attribute), so snap can't pull the row back mid-drag.
      list.dataset.dragging = "true";
    }
    if (drag.current.active) {
      // Follow the pointer, but never more than one card away from where the drag started.
      const slideWidth = (list.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      const limit = slideWidth || Math.abs(distance);
      const offset = Math.max(-limit, Math.min(limit, -distance));
      list.scrollLeft = drag.current.startScroll + offset;
    }
  };

  // Let go: move exactly ONE card in the drag direction (never several), or back if the drag was tiny.
  const endDrag = (event: PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    drag.current.pending = false;
    if (!drag.current.active || !list) return;
    drag.current.active = false;
    if (list.hasPointerCapture(event.pointerId)) list.releasePointerCapture(event.pointerId);

    // Card the drag started on (all slides are the same width), then ±1 depending on the direction.
    const slideWidth = (list.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    const maxScroll = list.scrollWidth - list.clientWidth;
    const moved = list.scrollLeft - drag.current.startScroll; // > 0 = dragged towards the next cards
    const startIndex = slideWidth ? Math.round(drag.current.startScroll / slideWidth) : 0;
    const step = moved > ONE_SLIDE_DRAG ? 1 : moved < -ONE_SLIDE_DRAG ? -1 : 0;
    const target = slideWidth
      ? Math.min(Math.max((startIndex + step) * slideWidth, 0), maxScroll)
      : list.scrollLeft;

    // Keep snap off until the glide has finished, otherwise snap and the glide fight and it jerks.
    // Saved in stopGlide so a new drag can cancel it (an old timer must never turn snap on mid-drag).
    const listener = new AbortController(); // removes the "scrollend" listener when aborted
    let timer = 0;
    const cleanUp = () => {
      listener.abort();
      window.clearTimeout(timer);
    };
    const snapBackOn = () => {
      cleanUp();
      stopGlide.current = null;
      list.dataset.dragging = "false";
    };
    list.addEventListener("scrollend", snapBackOn, { signal: listener.signal });
    timer = window.setTimeout(snapBackOn, 600); // fallback for browsers without "scrollend"
    stopGlide.current = cleanUp;
    list.scrollTo({ left: target, behavior: behavior() });
  };

  const dotColours =
    tone === "light"
      ? { idle: "bg-[#ffffff4d]", active: "bg-[#ffffff]", focus: "focus-visible:outline-[#ffffff]" }
      : { idle: "bg-[#0000004d]", active: "bg-[#6b1720]", focus: "focus-visible:outline-[#000000]" };

  return (
    <div className={className}>
      <ul
        ref={listRef}
        tabIndex={canScroll ? 0 : undefined}
        aria-label={`${label} — drag or swipe to see more`}
        data-dragging="false"
        data-scrollable={canScroll}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        // Stop the browser's own "drag the picture" ghost image, which cancels our drag.
        onDragStart={(event) => event.preventDefault()}
        onScroll={measure}
        className={cn(
          "flex touch-pan-y snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:data-[scrollable=true]:cursor-grab data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none focus-visible:outline-2 focus-visible:outline-offset-4",
          GUTTERS[gutter].list,
        )}
      >
        {slides.map((slide, index) => (
          // snap-always: a touch swipe stops at the next card (one card per swipe, no flying to the end).
          <li key={index} className={cn("shrink-0 snap-start snap-always", GUTTERS[gutter].slide, slideClassName)}>
            {slide}
          </li>
        ))}
      </ul>

      {/* Thin lines — active = long and solid, others = short and faded. Each has a bigger invisible tap area. Hidden when nothing scrolls. */}
      {canScroll && (
        <div role="group" aria-label={`${label} — choose a position`} className="mt-4 flex items-center justify-center lg:mt-6">
          {Array.from({ length: dots.count }, (_, index) => {
            const active = index === dots.active;
            return (
              <button
                key={index}
                type="button"
                aria-label={`Go to part ${index + 1} of ${dots.count}`}
                aria-current={active ? "true" : undefined}
                onClick={() => scrollToDot(index)}
                className={cn("group flex items-center px-0.5 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-0", dotColours.focus)}
              >
                <span
                  aria-hidden
                  className={cn(
                    "block transition-all duration-300 motion-reduce:transition-none",
                    active ? cn("h-0.5 w-8", dotColours.active) : cn("h-0.5 w-4 group-hover:opacity-70", dotColours.idle),
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
