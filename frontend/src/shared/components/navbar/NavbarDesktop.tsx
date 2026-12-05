"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  NAV_LINKS,
  SERVICE_ITEMS,
  isActiveRoute,
  isServicesItem,
  type NavItem,
} from "@/shared/constants/navbar";
import { ArrowIcon, ChevronIcon, FADE_HOVER, FOCUS_RING, LINK_BASE, NO_MOTION, NavLink } from "./NavbarShared";

/* ───────────────────────── Services: desktop dropdown ───────────────────────── */

/** Hover / focus / click dropdown (lg+). Closes on scroll, Escape, outside click, blur and route change. */
function ServicesDropdown({ item, pathname }: { item: NavItem; pathname: string }) {
  const [menuState, setMenuState] = useState<"closed" | "hover" | "open">("closed");
  const open = menuState !== "closed";
  const rootRef = useRef<HTMLLIElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const panelId = useId();

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    setMenuState("closed");
  }, []);
  const show = useCallback(() => {
    window.clearTimeout(timer.current);
    setMenuState((state) => state === "closed" ? "hover" : state);
  }, []);
  const hideSoon = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(close, 120);
  }, [close]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const root = rootRef.current;
      if (root?.contains(document.activeElement)) root.querySelector("button")?.focus();
      close();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };

    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, close]);

  const active = isActiveRoute(pathname, item.href) || SERVICE_ITEMS.some((c) => isActiveRoute(pathname, c.href));

  return (
    <li
      ref={rootRef}
      className="relative flex h-[var(--navbar-h)] items-center"
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <Typography
        as="button"
        type="button"
        variant="body"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setMenuState((state) => state === "open" ? "closed" : "open")}
        className={`flex cursor-pointer items-center gap-1 whitespace-nowrap uppercase text-black ${active ? "font-65-medium!" : "font-55-roman!"} ${FADE_HOVER} ${FOCUS_RING}`}
      >
        {item.label}
        <ChevronIcon className={`size-3.5 transition-transform duration-300 ${NO_MOTION} ${open ? "rotate-180" : ""}`} />
      </Typography>

      {/* Panel sits flush under the header, so there is no hover gap to cross */}
      <div
        id={panelId}
        className={`absolute top-full left-1/2 z-50 w-max min-w-64 -translate-x-1/2 transition-[opacity,transform,visibility] duration-200 ease-out ${NO_MOTION} ${
          open ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
        }`}
      >
        
        <ul className="border-t-2 border-[#772427] bg-white py-2 shadow-[0_24px_40px_-16px_rgba(0,0,0,0.3)]">
          {SERVICE_ITEMS.map((child) => (
            <li key={child.href}>
              <Typography
                as={Link}
                variant="body"
                href={child.href}
                onClick={close}
                aria-current={isActiveRoute(pathname, child.href) ? "page" : undefined}
                className={`group/item flex items-center justify-between gap-6 border-l-2 border-transparent px-6 py-3.5 whitespace-nowrap transition-colors duration-200 hover:border-[#772427] hover:bg-[#772427]/5 focus-visible:border-[#772427] focus-visible:bg-[#772427]/5 focus-visible:outline-none aria-[current=page]:border-[#772427] ${LINK_BASE}`}
              >
                {child.label}
                <ArrowIcon
                  className={`size-4 shrink-0 -translate-x-2 text-[#772427] opacity-0 transition-all duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100 ${NO_MOTION}`}
                />
              </Typography>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/* ───────────────────────────── Desktop nav (lg+) ───────────────────────────── */

export function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden flex-1 items-center justify-center lg:flex">
      <ul className="flex items-center gap-4 xl:gap-8">
        {NAV_LINKS.map((item) =>
          isServicesItem(item) ? (
            <ServicesDropdown key={`services-menu:${pathname}`} item={item} pathname={pathname} />
          ) : (
            <li key={item.href}>
              <NavLink {...item} active={isActiveRoute(pathname, item.href)} className="whitespace-nowrap" />
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
