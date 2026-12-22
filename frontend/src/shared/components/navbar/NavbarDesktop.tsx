"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  NAV_LINKS,
  isActiveRoute,
  isServicesItem,
  type NavItem,
} from "@/shared/constants/navbar";
import { ArrowIcon, ChevronIcon, FADE_HOVER, FOCUS_RING, LINK_BASE, NO_MOTION, NavLink } from "./NavbarShared";

/* ───────────────────────── Services: desktop dropdown ───────────────────────── */

/**
 * Click-only dropdown (lg+). "Services" is not a link, it only opens the menu.
 * Closes on scroll, Escape, outside click, blur and picking an item.
 * Route changes reset it because DesktopNav re-keys this component on every pathname.
 */
function ServicesDropdown({
  item,
  pathname,
  serviceItems,
}: {
  item: NavItem;
  pathname: string;
  serviceItems: readonly NavItem[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Give focus back to the trigger so keyboard users don't lose their place.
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

  // Highlighted while the person is on any service page.
  const active =
    isActiveRoute(pathname, "/services") ||
    serviceItems.some((child) => isActiveRoute(pathname, child.href));

  return (
    <li
      ref={rootRef}
      className="relative flex h-[var(--navbar-h)] items-center"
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
        onClick={() => setOpen((prev) => !prev)}
        className={`flex cursor-pointer items-center gap-1 whitespace-nowrap uppercase text-black ${active ? "font-65-medium!" : "font-55-roman!"} ${FADE_HOVER} ${FOCUS_RING}`}
      >
        {item.label}
        <ChevronIcon className={`size-3.5 transition-transform duration-300 ${NO_MOTION} ${open ? "rotate-180" : ""}`} />
      </Typography>

      {/* Panel sits flush under the header */}
      <div
        id={panelId}
        className={`absolute top-full left-1/2 z-50 w-max min-w-64 -translate-x-1/2 transition-[opacity,transform,visibility] duration-200 ease-out ${NO_MOTION} ${
          open ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
        }`}
      >
        <ul className="border-t-2 border-[#772427] bg-white py-2 shadow-[0_24px_40px_-16px_rgba(0,0,0,0.3)]">
          {serviceItems.map((child) => (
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

export function DesktopNav({
  pathname,
  serviceItems,
}: {
  pathname: string;
  serviceItems: readonly NavItem[];
}) {
  return (
    <nav aria-label="Main" className="hidden flex-1 items-center justify-center lg:flex">
      <ul className="flex items-center gap-4 xl:gap-8">
        {NAV_LINKS.map((item) =>
          isServicesItem(item) ? (
            // Re-keyed on every route change, which closes the dropdown without an effect.
            <ServicesDropdown
              key={`services-menu:${pathname}`}
              item={item}
              pathname={pathname}
              serviceItems={serviceItems}
            />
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