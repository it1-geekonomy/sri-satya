"use client";

import { useEffect, useState } from "react";
import { fetchHomeBanners, type HomeBannerSlide } from "@/lib/api/homeBanners";

export type HomeBannersStatus = "loading" | "ready" | "error";

/** Banners from the CMS plus a status, so the UI can tell "still loading" from "nothing published". */
export function useHomeBanners(): { slides: HomeBannerSlide[]; status: HomeBannersStatus } {
  const [state, setState] = useState<{ slides: HomeBannerSlide[]; status: HomeBannersStatus }>({
    slides: [],
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchHomeBanners(controller.signal)
      .then((slides) => setState({ slides, status: "ready" }))
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name === "AbortError") return;
        setState({ slides: [], status: "error" });
      });

    return () => controller.abort();
  }, []);

  return state;
}