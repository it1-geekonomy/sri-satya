"use client";

import { useSyncExternalStore } from "react";
import { MAX_VIEWPORT_PX, MIN_VIEWPORT_PX } from "@/lib/type-scale";

const subscribe = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

/** Live viewport width so the team can see where they sit on the fluid range. */
export function ViewportBadge() {
  const width = useSyncExternalStore(
    subscribe,
    () => window.innerWidth,
    () => null,
  );

  const pct =
    width === null
      ? 0
      : Math.min(100, Math.max(0, ((width - MIN_VIEWPORT_PX) / (MAX_VIEWPORT_PX - MIN_VIEWPORT_PX)) * 100));

  return (
    <div className="fixed right-4 bottom-4 z-10 w-56 rounded-lg border border-foreground/15 bg-background/90 p-3 text-xs shadow-sm backdrop-blur">
      <div className="flex justify-between font-mono">
        <span>viewport</span>
        <span>{width === null ? "—" : `${width}px`}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10">
        <div className="h-full rounded-full bg-foreground/70" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 flex justify-between font-mono text-foreground/50">
        <span>{MIN_VIEWPORT_PX}</span>
        <span>{MAX_VIEWPORT_PX}</span>
      </div>
    </div>
  );
}
