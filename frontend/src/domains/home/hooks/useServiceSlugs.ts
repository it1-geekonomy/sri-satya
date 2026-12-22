"use client";

import { useEffect, useState } from "react";
import { fetchServiceSlugs, type CmsServiceSlug } from "@/lib/api/serviceSlugs";

/** Slugs of the published CMS services. Empty until the API answers (and if it fails). */
export function useServiceSlugs(): CmsServiceSlug[] {
  const [services, setServices] = useState<CmsServiceSlug[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    fetchServiceSlugs(controller.signal)
      .then(setServices)
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name === "AbortError") return;
        setServices([]);
      });

    return () => controller.abort();
  }, []);

  return services;
}