import Link from "next/link";
import { cn } from "@/lib/cn";
import type { CmsBreadcrumbItem } from "../../_lib/cms-breadcrumbs";

function Chevron() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className="size-3 shrink-0 text-[#b8b8b4]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="m6 4 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type AdminCmsBreadcrumbProps = {
  items: readonly CmsBreadcrumbItem[];
  className?: string;
};

export function AdminCmsBreadcrumb({ items, className }: AdminCmsBreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn("w-full", className)}>
      <div className="w-full overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] [scrollbar-width:thin]">
        <ol className="inline-flex max-w-none list-none flex-row flex-nowrap items-center gap-x-2 p-0 m-0 py-0.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li
                key={`${item.label}-${index}`}
                className="flex shrink-0 items-center gap-2"
              >
                {index > 0 ? <Chevron /> : null}
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="whitespace-nowrap font-55-roman text-base leading-snug text-[#4a4a48] transition-colors hover:text-[#6b1720]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "whitespace-nowrap font-55-roman text-base leading-snug",
                      isLast ? "text-[#8e8e8e]" : "text-[#4a4a48]",
                    )}
                    aria-current={isLast ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}