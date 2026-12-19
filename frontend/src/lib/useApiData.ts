"use client";

import { useEffect, useState } from "react";

/**
 * Loads CMS data in the browser (shows in DevTools → Network → Fetch/XHR).
 * `load` is one of the getXxx() functions in domains/<page>/api.ts.
 * Returns null while loading, then the list (empty if the API is down or has nothing published).
 */
export function useApiData<T>(load: () => Promise<T[]>): T[] | null {
  const [data, setData] = useState<T[] | null>(null);

  useEffect(() => {
    let active = true; // ignore the answer if the component is gone before it arrives
    load().then((result) => {
      if (active) setData(result);
    });
    return () => {
      active = false;
    };
  }, [load]);

  return data;
}
