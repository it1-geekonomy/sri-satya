"use client";

import { useEffect, useState } from "react";
import { fetchHomeStats, type HomeStat } from "@/lib/api/homeStats";

export type HomeStatsStatus = "loading" | "ready" | "error";

/** Published stats from the CMS plus a status. Empty list while loading, on error, or if none are published. */
export function useHomeStats(): { stats: HomeStat[]; status: HomeStatsStatus } {
  const [state, setState] = useState<{ stats: HomeStat[]; status: HomeStatsStatus }>({
    stats: [],
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchHomeStats(controller.signal)
      .then((stats) => setState({ stats, status: "ready" }))
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name === "AbortError") return;
        setState({ stats: [], status: "error" });
      });

    return () => controller.abort();
  }, []);

  return state;
}