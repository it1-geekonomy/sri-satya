"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { LOGO } from "@/shared/constants/navbar";
import { ADMIN_HEADER_HEIGHT_CLASS } from "../_constants/admin-layout";
import { useAdminMobileNav } from "./AdminMobileNavContext";

function MobileMenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      aria-hidden="true"
      className="size-[18px]"
    >
      <path
        d="M5 7h14"
        className={cn(
          "origin-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open && "translate-y-[5px] rotate-45",
        )}
      />
      <path
        d="M5 12h14"
        className={cn(
          "transition-opacity duration-200 motion-reduce:transition-none",
          open ? "opacity-0" : "opacity-100",
        )}
      />
      <path
        d="M5 17h14"
        className={cn(
          "origin-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open && "-translate-y-[5px] -rotate-45",
        )}
      />
    </svg>
  );
}

function ExternalSiteIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

export function AdminHeader() {
  const mobileNav = useAdminMobileNav();
  const menuOpen = mobileNav?.open ?? false;
  const showMenuButton = mobileNav && !mobileNav.useDesktopRail;

  return (
    <header
      className={cn(
        "sticky top-0 z-[60] flex shrink-0 items-center gap-2 border-b border-[#e5e5e2] bg-white px-3 sm:gap-3 sm:px-5 lg:px-6",
        mobileNav?.useDesktopRail && "z-40",
        ADMIN_HEADER_HEIGHT_CLASS,
      )}
    >
      <Link
        href="/admin"
        className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720]"
        aria-label={`${LOGO.alt} – Admin home`}
      >
        <Image
          src={LOGO.src}
          alt={LOGO.alt}
          width={LOGO.width}
          height={LOGO.height}
          priority
          className="h-8 w-auto sm:h-9"
        />
      </Link>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-2.5">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex h-9 items-center gap-2 border border-[#d6d6d2] bg-[#fafaf9] px-2.5 font-55-roman text-[10px] tracking-[0.05em] text-[#202020] uppercase transition-colors sm:px-3.5 sm:text-[11px]",
            "hover:border-[#6b1720] hover:bg-white hover:text-[#6b1720]",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
          )}
        >
          <ExternalSiteIcon className="size-3.5 shrink-0 text-[#6b1720]" />
          <span className="max-[380px]:hidden">View site</span>
        </Link>

        {showMenuButton ? (
          <button
            type="button"
            onClick={mobileNav.toggle}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="admin-mobile-nav"
            className={cn(
              "flex size-9 cursor-pointer items-center justify-center rounded-sm border border-[#e0e0dc] bg-[#fafaf9] text-[#6b1720]",
              "transition-colors hover:border-[#6b1720] hover:bg-white",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
              menuOpen && "border-[#6b1720] bg-white",
            )}
          >
            <MobileMenuIcon open={menuOpen} />
          </button>
        ) : null}
      </div>
    </header>
  );
}