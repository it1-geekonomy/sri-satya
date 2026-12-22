import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminShell } from "./_components/AdminShell";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** Admin shell — kept separate from the public website. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-[#f8f8f7] px-5">
          <p className="text-sm tracking-[0.04em] text-[#626260]">
            Loading admin...
          </p>
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
