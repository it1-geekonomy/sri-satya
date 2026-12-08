"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  clearAdminSession,
  fetchCurrentAdmin,
  getStoredToken,
  type AdminUser,
} from "../_lib/auth";
import { AdminSidebarContent } from "./AdminSidebar";

const LOGIN_PATH = "/admin/login";

function ProtectedAdminFrame({
  pathname,
  children,
}: {
  pathname: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace(LOGIN_PATH);
      return;
    }

    let cancelled = false;

    fetchCurrentAdmin(token)
      .then((verifiedUser) => {
        if (cancelled) return;
        setUser(verifiedUser);
      })
      .catch(() => {
        if (cancelled) return;
        clearAdminSession();
        router.replace(LOGIN_PATH);
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleSignOut = () => {
    clearAdminSession();
    setUser(null);
    setMobileOpen(false);
    router.replace(LOGIN_PATH);
  };

  if (!user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#f8f8f7] px-5">
        <p className="font-45-light text-sm tracking-[0.04em] text-[#626260]">
          Verifying admin session...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 bg-white text-[#202020]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#e5e5e2] md:sticky md:top-0 md:block md:h-screen">
        <AdminSidebarContent
          pathname={pathname}
          user={user}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-64 border-r border-[#e5e5e2] bg-[#fafaf9] shadow-xl">
            <AdminSidebarContent
              pathname={pathname}
              user={user}
              onSignOut={handleSignOut}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#e5e5e2] bg-[#fafaf9] px-5 py-3 md:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="inline-flex size-9 cursor-pointer items-center justify-center border border-[#d6d6d2] bg-white text-[#202020]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
                className="size-5"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <Link href="/admin" className="inline-flex items-center">
              <Image
                src="/navLOGO.png"
                alt="Sri Satya Constructions"
                width={130}
                height={36}
                className="h-8 w-auto"
              />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="cursor-pointer border border-[#202020] px-3 py-1.5 font-55-roman text-xs tracking-[0.04em] text-[#202020] uppercase"
          >
            Sign out
          </button>
        </header>

        <main className="flex flex-1 flex-col p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === LOGIN_PATH) {
    return <>{children}</>;
  }
  return <ProtectedAdminFrame pathname={pathname}>{children}</ProtectedAdminFrame>;
}
