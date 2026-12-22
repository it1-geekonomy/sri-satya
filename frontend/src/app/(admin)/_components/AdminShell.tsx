"use client";

import { type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AdminAuthProvider, useAdminAuth } from "../_lib/AdminAuthProvider";
import { AdminSidebar } from "./AdminSidebar";
import { CmsDialogProvider } from "./cms/CmsDialogProvider";

const LOGIN_PATH = "/admin/login";

function AdminLoadingScreen() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f8f8f7] px-5">
      <p className="font-45-light text-sm tracking-[0.04em] text-[#626260]">
        Verifying admin session...
      </p>
    </div>
  );
}

function ProtectedAdminFrame({ children }: { children: ReactNode }) {
  const { user, loading, signOut } = useAdminAuth();
  const showShell = Boolean(user) && !loading;

  return (
    <CmsDialogProvider>
      {!showShell ? <AdminLoadingScreen /> : null}
      <div hidden={!showShell} aria-hidden={!showShell}>
        {user ? (
          <AdminSidebar user={user} onSignOut={signOut}>
            <div className="flex w-full min-w-0 flex-1 flex-col p-3 sm:p-5 lg:p-8">
              {children}
            </div>
          </AdminSidebar>
        ) : (
          children
        )}
      </div>
    </CmsDialogProvider>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === LOGIN_PATH) {
    return <>{children}</>;
  }

  return (
    <AdminAuthProvider>
      <ProtectedAdminFrame>{children}</ProtectedAdminFrame>
    </AdminAuthProvider>
  );
}