"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getServicesDropdown, type ApiServiceDropdownItem } from "./api";

/**
 * Current service slugs for the public menus.
 * Refetches on route changes and when the tab is focused, so a CMS slug edit
 * is used by the next service link click.
 */
export function useServicesDropdown(): ApiServiceDropdownItem[] | null {
  const pathname = usePathname();
  const [services, setServices] = useState<ApiServiceDropdownItem[] | null>(null);

  useEffect(() => {
    let active = true;

    const load = () => {
      getServicesDropdown().then((items) => {
        if (!active) return;
        // Keep the last good list if a refresh fails, so menus do not fall back to old slugs.
        setServices((current) => (items.length > 0 ? items : (current ?? items)));
      });
    };

    load();

    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };

    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [pathname]);

  return services;
}
