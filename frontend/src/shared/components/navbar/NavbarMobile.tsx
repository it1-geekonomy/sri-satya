"use client";

import { useCallback, useEffect, useId, useState } from "react";
import {
  DESKTOP_MEDIA_QUERY,
  MOBILE_MENU_ID,
  NAV_LINKS,
  SERVICE_ITEMS,
  getStaggerDelay,
  isActiveRoute,
  isServicesItem,
  type NavItem,
} from "@/shared/constants/navbar";
import { ChevronIcon, CtaButton, FOCUS_RING, NO_MOTION, NavLink } from "./NavbarShared";

/* ───────────────────────────── Hook ───────────────────────────── */

/** Closes on route change, Escape and desktop resize; locks body scroll while open. */
export function useMobileMenu(pathname: string) {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((prev) => !prev), []);

  useEffect(close, [pathname, close]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onChange = () => mediaQuery.matches && close();

    window.addEventListener("keydown", onKeyDown);
    mediaQuery.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      mediaQuery.removeEventListener("change", onChange);
    };
  }, [close]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return { open, toggle, close };
}

/* ───────────────────────────── Primitives ───────────────────────────── */

const ActiveDot = () => <span className="size-2 rounded-full bg-[#772427]" aria-hidden="true" />;

/* ───────────────────────────── Hamburger toggle ───────────────────────────── */

const BAR = `absolute left-0 h-0.5 w-full bg-black transition-all duration-300 ${NO_MOTION}`;

export function MenuToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={MOBILE_MENU_ID}
      aria-label={open ? "Close menu" : "Open menu"}
      className={`-mr-3 flex size-12 shrink-0 items-center justify-center lg:hidden ${FOCUS_RING}`}
    >
      <span className="relative block h-4 w-6">
        <span className={`${BAR} ${open ? "top-[7px] rotate-45" : "top-0"}`} />
        <span className={`${BAR} top-[7px] ${open ? "scale-x-0 opacity-0" : "opacity-100"}`} />
        <span className={`${BAR} ${open ? "top-[7px] -rotate-45" : "top-[14px]"}`} />
      </span>
    </button>
  );
}

/* ───────────────────────── Services: mobile accordion ───────────────────────── */

type MobileServicesItemProps = {
  item: NavItem;
  pathname: string;
  menuOpen: boolean;
  onNavigate: () => void;
  className: string;
};

function MobileServicesItem({ item, pathname, menuOpen, onNavigate, className }: MobileServicesItemProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  // Collapse again whenever the whole menu closes.
  useEffect(() => {
    if (!menuOpen) setExpanded(false);
  }, [menuOpen]);

  const active = isActiveRoute(pathname, item.href) || SERVICE_ITEMS.some((c) => isActiveRoute(pathname, c.href));

  return (
    <li className={className}>
      <div className="flex items-center">
        <NavLink {...item} active={active} onClick={onNavigate} className="flex flex-1 items-center gap-3 py-4">
          {active && <ActiveDot />}
        </NavLink>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls={listId}
          aria-label={expanded ? "Collapse services" : "Expand services"}
          className={`-mr-3 flex size-12 shrink-0 items-center justify-center text-black ${FOCUS_RING}`}
        >
          <ChevronIcon className={`size-5 transition-transform duration-300 ${NO_MOTION} ${expanded ? "rotate-180" : ""}`} />
        </button>
      </div>

      <div
        id={listId}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${NO_MOTION} ${
          expanded ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="mb-4 ml-1 flex flex-col border-l-2 border-[#772427]/30">
            {SERVICE_ITEMS.map((child) => (
              <li key={child.href}>
                <NavLink
                  {...child}
                  active={isActiveRoute(pathname, child.href)}
                  onClick={onNavigate}
                  className="block py-3 pl-4"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

/* ───────────────────────────── Mobile menu ───────────────────────────── */

const MENU_ITEM = `transition-all duration-500 ease-out ${NO_MOTION}`;

type MobileMenuProps = {
  open: boolean;
  pathname: string;
  onNavigate: () => void;
};

export function MobileMenu({ open, pathname, onNavigate }: MobileMenuProps) {
  const itemState = open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0";

  return (
    <div
      id={MOBILE_MENU_ID}
      className={`absolute top-full left-0 grid w-full bg-white transition-[grid-template-rows,visibility] duration-500 ease-out lg:hidden ${NO_MOTION} ${
        open ? "visible grid-rows-[1fr] shadow-[0_20px_30px_-20px_rgba(0,0,0,0.25)]" : "invisible grid-rows-[0fr]"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <nav
          aria-label="Mobile"
          className="flex max-h-[calc(100dvh-var(--navbar-h))] flex-col overflow-y-auto border-t border-black/10"
        >
          <ul className="flex flex-col px-5 py-2 sm:px-8">
            {NAV_LINKS.map((item, index) => {
              const itemClass = `border-b border-black/10 ${MENU_ITEM} ${itemState} ${getStaggerDelay(index, open)}`;

              if (isServicesItem(item)) {
                return (
                  <MobileServicesItem
                    key={item.href}
                    item={item}
                    pathname={pathname}
                    menuOpen={open}
                    onNavigate={onNavigate}
                    className={itemClass}
                  />
                );
              }

              const active = isActiveRoute(pathname, item.href);
              return (
                <li key={item.href} className={itemClass}>
                  <NavLink {...item} active={active} onClick={onNavigate} className="flex items-center justify-between py-4">
                    {active && <ActiveDot />}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {/* Below md the CTA lives in the menu; from md up it's in the header bar */}
          <div className={`flex justify-center px-5 pb-6 sm:px-8 md:hidden ${MENU_ITEM} ${itemState} ${getStaggerDelay(NAV_LINKS.length, open)}`}>
            <CtaButton onClick={onNavigate} compact />
          </div>
        </nav>
      </div>
    </div>
  );
}