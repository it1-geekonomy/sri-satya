"use client";

import { useEffect, useState } from "react";
import { fetchHomeProjects, type HomeProjectCard } from "@/lib/api/homeProjects";

export type HomeProjectsStatus = "loading" | "ready";

/** Published projects from the CMS. `status` stays "loading" until the API has answered (with projects, nothing, or an error). */
export function useHomeProjects(): { projects: HomeProjectCard[]; status: HomeProjectsStatus } {
  const [state, setState] = useState<{ projects: HomeProjectCard[]; status: HomeProjectsStatus }>({
    projects: [],
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchHomeProjects(undefined, controller.signal)
      .then((projects) => setState({ projects, status: "ready" }))
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name === "AbortError") return;
        setState({ projects: [], status: "ready" });
      });

    return () => controller.abort();
  }, []);

  return state;
}