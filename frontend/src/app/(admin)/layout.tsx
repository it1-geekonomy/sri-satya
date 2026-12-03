import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** Admin shell — kept separate from the public website. Sidebar/nav go here. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1">
      <aside className="hidden w-60 shrink-0 border-r border-foreground/10 p-6 md:block">
        <span className="font-primary text-sm font-medium uppercase tracking-wider">Admin</span>
      </aside>
      <main className="flex flex-1 flex-col p-6">{children}</main>
    </div>
  );
}
