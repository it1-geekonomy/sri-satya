import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { LOGO } from "@/shared/constants/navbar";
import {
  ADMIN_NAV_GROUPS,
  isAdminNavActive,
  type AdminNavIcon,
} from "../_constants/navigation";
import type { AdminUser } from "../_lib/auth";

const FADE = "transition-opacity duration-200 ease-out motion-reduce:transition-none";
const PANEL_TOGGLE_EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";

export type AdminSidebarToggleProps = {
  open: boolean;
  label: string;
  onToggle: () => void;
};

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
          PANEL_TOGGLE_EASE,
          !open && "rotate-180",
        )}
      />
    </svg>
  );
}

function NavIcon({ icon, className }: { icon: AdminNavIcon; className?: string }) {
  const shared = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: cn("size-[17px] shrink-0 opacity-90", className),
  };

  switch (icon) {
    case "dashboard":
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="7" height="9" />
          <rect x="14" y="3" width="7" height="5" />
          <rect x="14" y="12" width="7" height="9" />
          <rect x="3" y="16" width="7" height="5" />
        </svg>
      );
    case "banners":
      return (
        <svg {...shared}>
          <rect x="3" y="5" width="18" height="14" rx="1" />
          <circle cx="8.5" cy="10" r="1.5" />
          <path d="m21 15-4.5-4.5L9 18" />
        </svg>
      );
    case "stats":
      return (
        <svg {...shared}>
          <path d="M4 20V10" />
          <path d="M10 20V4" />
          <path d="M16 20v-7" />
          <path d="M22 20H2" />
        </svg>
      );
    case "projects":
      return (
        <svg {...shared}>
          <path d="M3 21h18" />
          <path d="M5 21V7l8-4v18" />
          <path d="M19 21V11l-6-4" />
          <path d="M9 9v.01M9 13v.01M9 17v.01" />
        </svg>
      );
    case "services":
      return (
        <svg {...shared}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "blogs":
      return (
        <svg {...shared}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8M8 17h6" />
        </svg>
      );
    case "clients":
      return (
        <svg {...shared}>
          <rect x="3" y="7" width="18" height="13" rx="1" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M3 12h18" />
        </svg>
      );
    case "certifications":
      return (
        <svg {...shared}>
          <circle cx="12" cy="9" r="6" />
          <path d="M9 14.5 7 22l5-2.5L17 22l-2-7.5" />
          <path d="m9.5 9 1.7 1.7L14.5 7.5" />
        </svg>
      );
    case "teams":
      return (
        <svg {...shared}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "legal":
      return (
        <svg {...shared}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "leads":
      return (
        <svg {...shared}>
          <rect x="2" y="4" width="20" height="16" rx="1" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case "users":
      return (
        <svg {...shared}>
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
  }
}

function SignOutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "A"
  );
}

export type AdminSidebarContentProps = {
  pathname: string;
  user: AdminUser;
  onSignOut: () => void;
  onNavigate?: () => void;
  collapsed?: boolean;
  /** Logo lives in the top navbar; sidebar nav only when false. */
  showLogo?: boolean;
  /** Mobile curtain: one scroll on the panel, not nested scroll regions. */
  variant?: "sidebar" | "mobile-sheet";
  /** Desktop rail: collapse control above the account block. */
  sidebarToggle?: AdminSidebarToggleProps;
};

export function AdminSidebarContent({
  pathname,
  user,
  onSignOut,
  onNavigate,
  collapsed = false,
  showLogo = false,
  variant = "sidebar",
  sidebarToggle,
}: AdminSidebarContentProps) {
  const hidden = collapsed ? "pointer-events-none opacity-0" : "opacity-100";
  const isSheet = variant === "mobile-sheet";
  const isCollapsedRail = collapsed && !isSheet;
  /** Expanded: block centered in sidebar; equal horizontal inset on every row. */
  const navColumn = cn(
    "flex w-full flex-col",
    isCollapsedRail ? "items-center" : "mx-auto max-w-[13rem] items-stretch",
  );
  const insetX = isCollapsedRail ? "px-0" : "px-3";
  const sidebarInset = isCollapsedRail ? "px-2" : "px-3";

  const renderNavLink = (item: (typeof ADMIN_NAV_GROUPS)[number]["items"][number]) => {
    const active = isAdminNavActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        aria-label={isCollapsedRail ? item.label : undefined}
        title={isCollapsedRail ? item.label : undefined}
        className={cn(
          "flex items-center font-55-roman text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
          isCollapsedRail
            ? "size-10 justify-center rounded-lg"
            : "h-10 w-full justify-start gap-2.5 rounded-sm px-3",
          active
            ? "bg-[#6b1720] text-white [&_svg]:text-white [&_svg]:opacity-100"
            : "text-[#2e2e2c] hover:bg-[#efefeb] hover:text-[#202020] [&_svg]:text-[#6b1720]",
        )}
      >
        <NavIcon
          icon={item.icon}
          className={cn(
            active ? "text-white" : undefined,
            isCollapsedRail && "size-[18px]!",
          )}
        />
        {isCollapsedRail ? null : (
          <span className={cn("font-55-roman text-sm", FADE, hidden)}>{item.label}</span>
        )}
      </Link>
    );
  };

  return (
    <div
      className={cn(
        "flex flex-col",
        isCollapsedRail ? "py-3" : "py-5",
        sidebarInset,
        isSheet ? "gap-0 px-3" : "h-full min-h-0",
      )}
    >
      <div
        className={cn(
          navColumn,
          isSheet
            ? undefined
            : "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:thin]",
        )}
      >
        {showLogo ? (
          <Link
            href="/admin"
            onClick={onNavigate}
            aria-label={LOGO.alt}
            title={collapsed ? LOGO.alt : undefined}
            className="relative flex h-10 items-center px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]"
          >
            <Image
              src={LOGO.src}
              alt=""
              width={LOGO.width}
              height={LOGO.height}
              className={cn("h-9 w-auto max-w-none sm:h-10", FADE, hidden)}
              priority
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-1/2 left-2 flex size-8 -translate-y-1/2 items-center justify-center bg-[#6b1720] font-55-roman text-sm text-white",
                FADE,
                collapsed ? "opacity-100" : "opacity-0",
              )}
            >
              {LOGO.alt?.trim()?.[0]?.toUpperCase() ?? "A"}
            </span>
          </Link>
        ) : null}

        {!isCollapsedRail && showLogo ? (
          <div className="mt-6 h-4 w-full" aria-hidden />
        ) : null}

        <nav
          aria-label="Admin CMS navigation"
          className={isCollapsedRail ? undefined : "space-y-5"}
        >
          {isCollapsedRail ? (
            <ul className="flex flex-col items-center gap-1">
              {ADMIN_NAV_GROUPS.flatMap((group) => group.items).map((item) => (
                <li key={item.href}>{renderNavLink(item)}</li>
              ))}
            </ul>
          ) : (
            ADMIN_NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <div
                  className={cn(
                    "relative flex h-4 w-full items-center justify-start",
                    insetX,
                  )}
                >
                  <p
                    className={cn(
                      "font-55-roman text-[11px] leading-4 tracking-[0.16em] whitespace-nowrap text-[#8e8e8e] uppercase",
                      FADE,
                      hidden,
                    )}
                  >
                    {group.title}
                  </p>
                </div>

                <ul className="mt-1.5 flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <li key={item.href} className="w-full">
                      {renderNavLink(item)}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </nav>
      </div>

      {sidebarToggle && !isSheet ? (
        <div className="relative mt-auto h-4 w-full shrink-0">
          <button
            type="button"
            onClick={sidebarToggle.onToggle}
            aria-label={sidebarToggle.label}
            aria-expanded={sidebarToggle.open}
            aria-controls="admin-sidebar"
            title={`${sidebarToggle.label} (Ctrl+B)`}
            className={cn(
              "absolute top-1/2 right-0 z-40 flex size-7 -translate-y-1/2 translate-x-1/2 cursor-pointer items-center justify-center",
              "border border-[#d9d9d5] bg-white text-[#626260] shadow-[0_1px_3px_rgba(32,32,32,0.08)]",
              "transition-colors hover:border-[#6b1720] hover:text-[#6b1720]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
              "after:absolute after:-inset-2 after:content-['']",
            )}
          >
            <PanelToggleIcon open={sidebarToggle.open} />
          </button>
        </div>
      ) : null}

      <div
        className={cn(
          navColumn,
          "shrink-0 border-t border-[#e5e5e2]",
          sidebarToggle && !isSheet ? "pt-5" : "pt-4",
          isSheet ? "mt-6" : undefined,
        )}
      >
        <div
          className={cn(
            "flex w-full items-center gap-3",
            insetX,
            isCollapsedRail ? "justify-center" : "justify-start",
          )}
          title={isCollapsedRail ? user.fullName : undefined}
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex shrink-0 items-center justify-center bg-[#efefeb] font-55-roman text-[#6b1720]",
              isCollapsedRail ? "size-9 rounded-lg text-[11px]" : "size-8 text-xs",
            )}
          >
            {initials(user.fullName)}
          </span>
          {isCollapsedRail ? null : (
            <div className={cn("min-w-0", FADE, hidden)}>
              <p className="truncate font-55-roman text-sm text-[#202020]">{user.fullName}</p>
              <p className="truncate font-45-light text-xs text-[#626260]">{user.email}</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onSignOut();
          }}
          aria-label="Sign out"
          title={isCollapsedRail ? "Sign out" : undefined}
          className={cn(
            "mt-3 flex cursor-pointer items-center gap-2.5 border border-[#202020] bg-transparent font-55-roman text-xs tracking-[0.04em] whitespace-nowrap text-[#202020] uppercase transition-colors hover:bg-[#202020] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
            insetX,
            isCollapsedRail
              ? "size-10 justify-center rounded-lg border-[#d6d6d2] hover:border-[#202020]"
              : "mt-4 h-9 w-full justify-center",
          )}
        >
          <SignOutIcon />
          {isCollapsedRail ? null : (
            <span className={cn(FADE, hidden)}>Sign out</span>
          )}
        </button>
      </div>
    </div>
  );
}