"use client";

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

type BlogCarouselProps = {
  label: string;
  children: ReactNode;
};

const ARROW_BASE =
  "flex size-[clamp(36px,2.8vw,44px)] items-center justify-center bg-black text-[clamp(16px,1.2vw,20px)] leading-none text-white transition-colors duration-200 hover:bg-[#6B1720] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F] disabled:cursor-not-allowed disabled:bg-[#BFBFBF] disabled:hover:bg-[#BFBFBF]";

const DRAG_START = 5; // px of movement before a click becomes a drag
const DRAG_TO_SHIFT = 50; // px of drag needed to move to the next card

/** Width of one card plus the gap. */
function getStep(el: HTMLElement) {
  const card = el.firstElementChild as HTMLElement | null;
  if (!card) return 0;
  return card.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
}

function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export default function BlogCarousel({ label, children }: BlogCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ canPrev: false, canNext: false });

  const dragRef = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const draggedRef = useRef(false);
  const snapTimerRef = useRef<number | undefined>(undefined);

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
      window.clearTimeout(snapTimerRef.current);
    };
  }, [updateEdges]);

  // Trackpad / wheel sideways: one card per gesture, however hard the swipe
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let locked = false;
    let timer: number | undefined;

    const handleWheel = (event: WheelEvent) => {
      const delta = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX;
      // Up / down keeps scrolling the page
      if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

      event.preventDefault();

      // Stay locked until the gesture (including its momentum) has stopped
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        locked = false;
      }, 200);

      if (locked || Math.abs(delta) < 4) return;
      locked = true;

      const step = getStep(el);
      if (!step) return;
      const index = Math.round(el.scrollLeft / step) + Math.sign(delta);
      el.scrollTo({ left: index * step, behavior: getScrollBehavior() });
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      window.clearTimeout(timer);
    };
  }, []);

  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;

    el.scrollBy({ left: direction * getStep(el), behavior: getScrollBehavior() });
  };

  // Hand scroll: mouse drag and finger swipe
  const handlePointerDown = (event: PointerEvent<HTMLUListElement>) => {
    draggedRef.current = false;
    if (!event.isPrimary || event.button !== 0) return;
    dragRef.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
  };

  const handlePointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    // Button released outside the carousel before the drag started
    if (event.buttons === 0) {
      dragRef.current = null;
      return;
    }

    const el = event.currentTarget;
    const distance = event.clientX - drag.x;

    if (!drag.moved) {
      if (Math.abs(distance) < DRAG_START) return;
      drag.moved = true;
      draggedRef.current = true;
      el.setPointerCapture(event.pointerId);
      window.clearTimeout(snapTimerRef.current);
      el.style.scrollSnapType = "none";
    }

    // Never drag further than one card
    const step = getStep(el);
    el.scrollLeft = drag.left - Math.max(-step, Math.min(step, distance));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLUListElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag?.moved) return;

    const el = event.currentTarget;
    const step = getStep(el);
    if (!step) return;

    const distance = event.clientX - drag.x;
    const cancelled = event.type === "pointercancel";
    const shift = cancelled || Math.abs(distance) < DRAG_TO_SHIFT ? 0 : distance < 0 ? 1 : -1;
    const behavior = getScrollBehavior();

    el.scrollTo({ left: (Math.round(drag.left / step) + shift) * step, behavior });

    // Turn snapping back on after the slide has finished
    snapTimerRef.current = window.setTimeout(
      () => {
        el.style.scrollSnapType = "";
      },
      behavior === "smooth" ? 500 : 0,
    );
  };

  // A drag must not open "Read more"
  const handleClickCapture = (event: MouseEvent<HTMLUListElement>) => {
    if (!draggedRef.current || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    draggedRef.current = false;
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={handleClickCapture}
        onDragStart={(event) => event.preventDefault()}
        className="flex cursor-grab select-none snap-x snap-mandatory [--gap:1rem] gap-[var(--gap)] touch-pan-y touch-pinch-zoom [overflow-x:hidden] [scrollbar-width:none] active:cursor-grabbing md:[--gap:1.5rem] [&::-webkit-scrollbar]:hidden"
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