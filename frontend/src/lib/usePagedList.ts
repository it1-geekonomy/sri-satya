"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PageMeta } from "@/lib/api";

type Status = "loading" | "idle" | "error";

/**
 * Loads a paginated CMS list in the browser, page by page (each page = one API call, visible in Network).
 * 1. Page 1 loads on open.  2. `loadMore()` (the "Load more" click) loads the next page and turns on `autoLoad`.
 * 3. With `autoLoad` on, the list footer calls `loadMore()` itself when scrolled near the end.
 * Stops on the backend's last page; never loads two pages at once; skips items already shown.
 *
 * `loadPage` and `getKey` must be defined outside the component (stable), e.g.
 *   const loadBlogs = (page: number) => getBlogsPage(page, 9);
 */
export function usePagedList<T>(
  loadPage: (page: number) => Promise<{ items: T[]; meta: PageMeta } | null>,
  getKey: (item: T) => string,
) {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(0); // last page loaded
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  const [autoLoad, setAutoLoad] = useState(false);
  const busy = useRef(false);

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

  useEffect(() => {
    load(1);
  }, [load]);

  return {
    items,
    hasMore: page < totalPages,
    loading: status === "loading",
    failed: status === "error",
    autoLoad,
    loadMore: () => {
      setAutoLoad(true);
      load(page + 1);
    },
    retry: () => load(page + 1),
  };
}
