"use client";

import { useCallback, useEffect, useState } from "react";

/** loading → ready (with the data) · not-found (no published item with that slug) · error (API down). */
export type DetailState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "not-found" }
  | { status: "error" };

/**
 * Load one item by slug in the browser (shows in DevTools → Network → Fetch/XHR), with a retry.
 * `load` must be a module-level function (stable), e.g. `getBlogDetail`.
 * Opening another slug (e.g. a related blog) shows "loading" again instead of the old item.
 */
export function useDetail<T>(slug: string, load: (slug: string) => Promise<T | "not-found" | null>) {
  const [attempt, setAttempt] = useState(0);
  // Each result remembers which slug + attempt it belongs to; anything else counts as still loading.
  const request = `${slug}#${attempt}`;
  const [result, setResult] = useState<{ request: string; state: DetailState<T> } | null>(null);

  useEffect(() => {
    let active = true;
    load(slug).then((data) => {
      if (!active) return;
      const state: DetailState<T> =
        data === "not-found" ? { status: "not-found" } : data === null ? { status: "error" } : { status: "ready", data };
      setResult({ request, state });
    });
    return () => {
      active = false;
    };
  }, [slug, load, request]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  const state: DetailState<T> = result?.request === request ? result.state : { status: "loading" };
  return { state, retry };
}
