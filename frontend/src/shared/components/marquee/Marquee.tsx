"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type MarqueeProps = {
  /** The row to scroll (e.g. a <ul> of logos). It is shown twice so the loop has no gap. */
  children: ReactNode;
  /** Seconds for one full loop of the row. Bigger = slower. */
  duration?: number;
  /** Pause while the mouse is over the strip (laptop/desktop). */
  pauseOnHover?: boolean;
  className?: string;
};

/**
 * Endless horizontal strip that scrolls by itself and can be dragged:
 * mouse drag on laptop/desktop, finger swipe on phone/tablet. After letting go it keeps scrolling from there.
 * With "reduce motion" turned on it does not move: only the first copy is shown (style it to wrap with motion-reduce: classes).
 */
export function Marquee({ children, duration = 35, pauseOnHover = true, className }: MarqueeProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstCopyRef = useRef<HTMLDivElement>(null);

  const offset = useRef(0); // current position of the strip, in px (0 or negative)
  const loopWidth = useRef(0); // width of one copy = distance of one full loop
  const hovered = useRef(false);
  const drag = useRef<{ pointerId: number; startX: number; startOffset: number } | null>(null);

  // Keep the position inside one loop so it never runs out of logos.
  const wrap = (x: number) => {
    const width = loopWidth.current;
    if (!width) return x;
    return ((x % width) - width) % width;
  };

  const paint = () => {
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${offset.current}px, 0, 0)`;
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const measure = () => {
      loopWidth.current = firstCopyRef.current?.offsetWidth ?? 0;
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (firstCopyRef.current) observer.observe(firstCopyRef.current);

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, 0.1); // cap big jumps (e.g. after switching tabs)
      last = now;
      if (!drag.current && !(pauseOnHover && hovered.current) && loopWidth.current) {
        offset.current = wrap(offset.current - (loopWidth.current / duration) * seconds);
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [duration, pauseOnHover]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startOffset: offset.current };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    offset.current = wrap(drag.current.startOffset + (event.clientX - drag.current.startX));
    paint();
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <div
      ref={viewportRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hovered.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hovered.current = false;
      }}
      className={cn(
        "cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing motion-reduce:cursor-auto [&_img]:pointer-events-none",
        className,
      )}
    >
      <div ref={trackRef} className="flex w-max will-change-transform motion-reduce:w-full">
        <div ref={firstCopyRef} className="flex shrink-0 motion-reduce:w-full">
          {children}
        </div>
        <div aria-hidden className="flex shrink-0 motion-reduce:hidden" inert>
          {children}
        </div>
      </div>
    </div>
  );
}
