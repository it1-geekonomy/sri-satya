"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  ADMIN_BELOW_HEADER_TOP,
  ADMIN_MOBILE_MENU_MAX_H,
  ADMIN_SIDEBAR_WIDTH_COLLAPSED_CLASS,
  ADMIN_SIDEBAR_WIDTH_EXPANDED_CLASS,
} from "../_constants/admin-layout";
import type { AdminUser } from "../_lib/auth";
import { AdminHeader } from "./AdminHeader";
import { AdminMobileNavContext } from "./AdminMobileNavContext";
import { useAdminDesktopRail } from "../_lib/use-admin-sidebar-rail";
import { AdminSidebarContent } from "./AdminSidebarContent";

const STORAGE_KEY = "admin-sidebar-expanded";
const MOTION_EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";
const CURTAIN_EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const CURTAIN_MS = "duration-[520ms]";

function PanelToggleIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <rect x="3" y="3" width="18" height="18" rx="1.5" />
      <path d="M9 3v18" />
      <path
        d="m16.5 15-3-3 3-3"
        className={cn(
          "origin-center transition-transform duration-300 [transform-box:fill-box] motion-reduce:transition-none",
          MOTION_EASE,
          !open && "rotate-180",
        )}
      />
    </svg>
  );
}

type AdminSidebarProps = {
  user: AdminUser;
  onSignOut: () => void;
  children: ReactNode;
};

export function AdminSidebar({ user, onSignOut, children }: AdminSidebarProps) {
  const pathname = usePathname();
  const layoutRowRef = useRef<HTMLDivElement>(null);
  const useDesktopRail = useAdminDesktopRail(layoutRowRef);

  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ready, setReady] = useState(false);

  const desktopExpanded = useDesktopRail && desktopOpen;
  const overlay = !useDesktopRail && mobileOpen;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) setDesktopOpen(saved === "1");
    } catch {
      /* ignore */
    }
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  const toggleDesktop = useCallback(() => {
    setDesktopOpen((v) => {
      try {
        localStorage.setItem(STORAGE_KEY, v ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !v;
    });
  }, []);

  const toggleMobile = useCallback(() => {
    setMobileOpen((v) => !v);
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, useDesktopRail]);

  useEffect(() => {
    if (useDesktopRail) setMobileOpen(false);
  }, [useDesktopRail]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t?.closest("input, textarea, select, [contenteditable='true']");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b" && !typing) {
        e.preventDefault();
        if (useDesktopRail) toggleDesktop();
        else toggleMobile();
      } else if (e.key === "Escape" && overlay) {
        closeMobile();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [useDesktopRail, toggleDesktop, toggleMobile, overlay, closeMobile]);

  useEffect(() => {
    if (!overlay) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [overlay]);

  const motion = ready ? `duration-300 ${MOTION_EASE} motion-reduce:transition-none` : "transition-none";
  const curtainMotion = ready
    ? `${CURTAIN_MS} ${CURTAIN_EASE} motion-reduce:transition-none`
    : "transition-none";
  const label = desktopOpen ? "Collapse sidebar" : "Expand sidebar";

  const mobileNavValue = {
    open: mobileOpen,
    toggle: toggleMobile,
    close: closeMobile,
    useDesktopRail,
  };

  const sidebarContentProps = {
    pathname,
    user,
    onSignOut,
    showLogo: false as const,
  };

  return (
    <AdminMobileNavContext.Provider value={mobileNavValue}>
      <div className="flex min-h-dvh flex-col bg-[#f7f7f5] text-[#202020]">
        <AdminHeader />

        <div ref={layoutRowRef} className="relative flex min-h-0 min-w-0 flex-1">
          {useDesktopRail ? (
            <div
              aria-hidden="true"
              className={cn(
                "shrink-0 transition-[width]",
                motion,
                desktopOpen
                  ? ADMIN_SIDEBAR_WIDTH_EXPANDED_CLASS
                  : ADMIN_SIDEBAR_WIDTH_COLLAPSED_CLASS,
              )}
            />
          ) : null}

          {useDesktopRail ? (
            <div
              className={cn(
                "fixed bottom-0 left-0 z-30 transition-[width]",
                ADMIN_BELOW_HEADER_TOP,
                motion,
                desktopExpanded
                  ? ADMIN_SIDEBAR_WIDTH_EXPANDED_CLASS
                  : ADMIN_SIDEBAR_WIDTH_COLLAPSED_CLASS,
              )}
            >
              <aside
                id="admin-sidebar"
                aria-label="Admin sidebar"
                className="flex h-full w-full flex-col border-r border-[#e5e5e2] bg-white"
              >
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]">
                  <AdminSidebarContent
                    {...sidebarContentProps}
                    collapsed={!desktopOpen}
                  />
                </div>
              </aside>

              <button
                type="button"
                onClick={toggleDesktop}
                aria-label={label}
                aria-expanded={desktopOpen}
                aria-controls="admin-sidebar"
                title={`${label} (Ctrl+B)`}
                className={cn(
                  "absolute top-10 left-full z-20 flex size-7 -translate-x-1/2 cursor-pointer items-center justify-center",
                  "border border-[#d9d9d5] bg-white text-[#626260] shadow-[0_1px_3px_rgba(32,32,32,0.08)]",
                  "transition-colors hover:border-[#6b1720] hover:text-[#6b1720]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
                  "after:absolute after:-inset-2 after:content-['']",
                )}
              >
                <PanelToggleIcon open={desktopOpen} />
              </button>
            </div>
          ) : null}

          {!useDesktopRail ? (
          <div
            aria-hidden="true"
            role="presentation"
            onClick={closeMobile}
            className={cn(
              "fixed inset-x-0 bottom-0 z-40 bg-[#202020]/40 backdrop-blur-[2px] transition-opacity",
              ADMIN_BELOW_HEADER_TOP,
              curtainMotion,
              overlay ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
            )}
          />
          ) : null}

          {!useDesktopRail ? (
          <nav
            id="admin-mobile-nav"
            aria-label="Admin mobile navigation"
            aria-hidden={!mobileOpen}
            className={cn(
              "fixed inset-x-0 z-50",
              ADMIN_BELOW_HEADER_TOP,
              !mobileOpen && "pointer-events-none",
            )}
          >
            <div
              className={cn(
                "overflow-hidden border-b border-[#e5e5e2] bg-white shadow-[0_20px_50px_-20px_rgba(32,32,32,0.35)]",
                "transition-[max-height,opacity] motion-reduce:transition-none",
                curtainMotion,
                mobileOpen ? "opacity-100" : "opacity-0",
                mobileOpen ? ADMIN_MOBILE_MENU_MAX_H : "max-h-0 border-b-0 shadow-none",
              )}
            >
              <div
                className={cn(
                  "overflow-x-hidden overflow-y-auto overscroll-y-contain touch-pan-y [-webkit-overflow-scrolling:touch]",
                  ADMIN_MOBILE_MENU_MAX_H,
                  "[scrollbar-width:thin]",
                  !mobileOpen && "overflow-hidden",
                )}
              >
                <AdminSidebarContent
                  {...sidebarContentProps}
                  variant="mobile-sheet"
                  collapsed={false}
                  onNavigate={closeMobile}
                />
              </div>
            </div>
          </nav>
          ) : null}

          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-auto overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </AdminMobileNavContext.Provider>
  );
}