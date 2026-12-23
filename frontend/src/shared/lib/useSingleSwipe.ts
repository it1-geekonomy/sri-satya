"use client";

import { useRef, type TouchEvent } from "react";

const SWIPE_THRESHOLD_PX = 35;

/**
 * Triggers a single -1 or +1 step per horizontal touch swipe,
 * preventing continuous momentum scrolling across multiple slides.
 */
export function useSingleSwipe(onStep: (delta: -1 | 1) => void) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy)) return;

    onStep(dx < 0 ? 1 : -1);
  };

  return { onTouchStart, onTouchEnd };
}
