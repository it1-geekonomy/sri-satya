"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { Typography } from "@/lib/Typography";
import {
  DESKTOP_MEDIA_QUERY,
  MOBILE_MENU_ID,
  NAV_LINKS,
  getStaggerDelay,
  isActiveRoute,
  isServicesItem,
  type NavItem,
} from "@/shared/constants/navbar";
import { ChevronIcon, CtaButton, FOCUS_RING, NO_MOTION, NavLink } from "./NavbarShared";

/* ───────────────────────────── Hook ───────────────────────────── */

/** Closes on route change, Escape and desktop resize; locks body scroll while open. */
export function useMobileMenu(pathname: string) {
  // The menu is "open for" one pathname, so changing route closes it without an effect.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  if (openPath !== null && !open) setOpenPath(null);

  const close = useCallback(() => setOpenPath(null), []);
  const toggle = useCallback(() => setOpenPath((prev) => (prev === pathname ? null : pathname)), [pathname]);

  useEffect(() => {
    if (!open) return;
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      document.getElementById(`${MOBILE_MENU_ID}-toggle`)?.focus();
      close();
    };
    const onChange = () => mediaQuery.matches && close();

    window.addEventListener("keydown", onKeyDown);
    mediaQuery.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      mediaQuery.removeEventListener("change", onChange);
    };
  }, [open, close]);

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
      id={`${MOBILE_MENU_ID}-toggle`}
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
  serviceItems: readonly NavItem[];
};

/** "Services" is not a link here, the whole row only opens / closes the list. */
function MobileServicesItem({
  item,
  pathname,
  menuOpen,
  onNavigate,
  className,
  serviceItems,
}: MobileServicesItemProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  // Collapse again whenever the whole menu closes. Done during render (not with a key)
  // so the item is not re-created and keeps its fade-in animation.
  if (!menuOpen && expanded) setExpanded(false);

  // Dot / bold label show while the person is on any service page.
  const active =
    isActiveRoute(pathname, "/services") ||
    serviceItems.some((child) => isActiveRoute(pathname, child.href));

  return (
    <li className={className}>
      <Typography
        as="button"
        type="button"
        variant="body"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls={listId}
        className={`flex w-full items-center gap-3 py-4 uppercase text-black ${active ? "font-65-medium!" : "font-55-roman!"} ${FOCUS_RING}`}
      >
        {item.label}
        {active && <ActiveDot />}
        <ChevronIcon className={`ml-auto size-5 transition-transform duration-300 ${NO_MOTION} ${expanded ? "rotate-180" : ""}`} />
      </Typography>

      <div
        id={listId}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${NO_MOTION} ${
          expanded ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="mb-4 ml-1 flex flex-col border-l-2 border-[#772427]/30">
            {serviceItems.map((child) => (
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
  serviceItems: readonly NavItem[];
};

export function MobileMenu({ open, pathname, onNavigate, serviceItems }: MobileMenuProps) {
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
                    serviceItems={serviceItems}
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