import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  ADMIN_NAV_GROUPS,
  isAdminNavActive,
  type AdminNavIcon,
} from "../_constants/navigation";
import type { AdminUser } from "../_lib/auth";

function NavIcon({ icon, className }: { icon: AdminNavIcon; className?: string }) {
  const shared = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: cn("size-[18px] shrink-0", className),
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

type AdminSidebarContentProps = {
  pathname: string;
  user: AdminUser;
  onSignOut: () => void;
  onNavigate?: () => void;
};

export function AdminSidebarContent({
  pathname,
  user,
  onSignOut,
  onNavigate,
}: AdminSidebarContentProps) {
  return (
    <div className="flex h-full flex-col justify-between bg-[#fafaf9] p-5">
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <Link href="/admin" onClick={onNavigate} className="inline-flex items-center">
          <Image
            src="/navLOGO.png"
            alt="Sri Satya Constructions"
            width={150}
            height={42}
            className="h-9 w-auto"
          />
        </Link>

        <div className="mt-6 flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 bg-[#6b1720]" />
          <span className="font-55-roman text-[11px] tracking-[0.22em] text-[#626260] uppercase">
            Admin CMS
          </span>
        </div>

        <nav aria-label="Admin CMS navigation" className="mt-5 space-y-5">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="px-2.5 font-55-roman text-[11px] tracking-[0.16em] text-[#8e8e8e] uppercase">
                {group.title}
              </p>
              <ul className="mt-1.5 flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = isAdminNavActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-2.5 rounded-sm px-2.5 py-2 font-55-roman text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]",
                          active
                            ? "bg-[#6b1720] text-white"
                            : "text-[#3a3a38] hover:bg-[#efefeb] hover:text-[#202020]",
                        )}
                      >
                        <NavIcon icon={item.icon} />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-5 shrink-0 border-t border-[#e5e5e2] pt-4">
        <p className="truncate font-55-roman text-sm text-[#202020]">{user.fullName}</p>
        <p className="truncate font-45-light text-xs text-[#626260]">{user.email}</p>

        <button
          type="button"
          onClick={onSignOut}
          className="mt-4 w-full cursor-pointer border border-[#202020] bg-transparent px-3 py-2 font-55-roman text-xs tracking-[0.04em] text-[#202020] uppercase transition-colors hover:bg-[#202020] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1720]"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
