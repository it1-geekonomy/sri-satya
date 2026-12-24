"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PageMeta } from "@/lib/api";

type Status = "loading" | "idle" | "error";

/**
 * Loads a paginated CMS list in the browser, page by page (each page = one API call, visible in Network).
 * 1. Page 1 loads on open.  2. `loadMore()` (the "Load more" click) loads the next page and turns on `autoLoad`.
 * 3. With `autoLoad` on, the list footer calls `loadMore()` itself when scrolled near the end.
 * 4. Optional `autoPagesPerClick`: after that many pages load by scrolling, `autoLoad` turns off again, so the
 *    "Load more" button returns and the user can reach the content below the list. Default: no limit.
 * Stops on the backend's last page; never loads two pages at once; skips items already shown.
 *
 * `loadPage` and `getKey` must be defined outside the component (stable), e.g.
 *   const loadBlogs = (page: number) => getBlogsPage(page, 9);
 */
export function usePagedList<T>(
  loadPage: (page: number) => Promise<{ items: T[]; meta: PageMeta } | null>,
  getKey: (item: T) => string,
  options: { autoPagesPerClick?: number; initialData?: { items: T[]; meta: PageMeta } | null } = {},
) {
  const autoPagesPerClick = options.autoPagesPerClick ?? Infinity;
  const initialData = options.initialData ?? null;
  const [items, setItems] = useState<T[]>(() => initialData?.items ?? []);
  const [page, setPage] = useState(() => initialData?.meta.page ?? 0); // last page loaded
  const [totalPages, setTotalPages] = useState(() => initialData?.meta.totalPages ?? 0);
  const [status, setStatus] = useState<Status>(() => (initialData ? "idle" : "loading"));
  const [autoLoad, setAutoLoad] = useState(false);
  const busy = useRef(false);
  const autoPagesLeft = useRef(0); // pages that may still load by scrolling since the last click

  const load = useCallback(
    async (next: number) => {
      if (busy.current) return;
      busy.current = true;
      setStatus("loading");

      const result = await loadPage(next);
      busy.current = false;
      if (!result) {
        setStatus("error");
        return;
      }

      // Skip anything already shown (pages can shift if a new item is published meanwhile).
      setItems((shown) => {
        const seen = new Set(shown.map(getKey));
        return [...shown, ...result.items.filter((item) => !seen.has(getKey(item)))];
      });
      setPage(result.meta.page);
      setTotalPages(result.meta.totalPages);
      setStatus("idle");
    },
    [loadPage, getKey],
  );

  const hasInitialData = useRef(initialData !== null);

  useEffect(() => {
    if (hasInitialData.current) {
      hasInitialData.current = false;
      return;
    }
    load(1);
  }, [load]);

  return {
    items,
    hasMore: page < totalPages,
    loading: status === "loading",
    failed: status === "error",
    autoLoad,
    loadMore: () => {
      if (autoLoad) {
        // Loaded by scrolling: count it; at the limit, stop and show the button again.
        autoPagesLeft.current -= 1;
        if (autoPagesLeft.current <= 0) setAutoLoad(false);
      } else {
        // "Load more" click: start a new run of scroll-loading.
        autoPagesLeft.current = autoPagesPerClick;
        if (autoPagesPerClick > 0) setAutoLoad(true);
      }
      load(page + 1);
    },
    retry: () => load(page + 1),
  };
}
