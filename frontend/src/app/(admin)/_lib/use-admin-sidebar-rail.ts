"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import {
  ADMIN_SIDEBAR_RAIL_MIN_ROW_PX,
  ADMIN_SIDEBAR_RAIL_MIN_VIEWPORT_PX,
} from "../_constants/admin-layout";

const VIEWPORT_MQ = `(min-width: ${ADMIN_SIDEBAR_RAIL_MIN_VIEWPORT_PX}px)`;

export function useAdminDesktopRail(rowRef: RefObject<HTMLElement | null>) {
  const [useDesktopRail, setUseDesktopRail] = useState(false);

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const sync = () => {
      const wideViewport = window.matchMedia(VIEWPORT_MQ).matches;
      const rowWidth = row.getBoundingClientRect().width;
      setUseDesktopRail(
        wideViewport && rowWidth >= ADMIN_SIDEBAR_RAIL_MIN_ROW_PX,
      );
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(row);
    window.addEventListener("resize", sync);

    const mq = window.matchMedia(VIEWPORT_MQ);
    mq.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
      mq.removeEventListener("change", sync);
    };
  }, [rowRef]);

  return useDesktopRail;
}