import { cn } from "@/lib/cn";

export function CmsStatusBadge({ status }: { status: unknown }) {
  const value = typeof status === "string" ? status.toLowerCase() : "";
  if (!value) return <span className="text-xs text-[#8e8e8e]">—</span>;

  const tone =
    value === "published"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : value === "draft"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-neutral-100 text-neutral-700 border-neutral-200";

  return (
    <span
      className={cn(
        "inline-flex items-center border px-2 py-0.5 font-55-roman text-[11px] tracking-[0.06em] uppercase",
        tone,
      )}
    >
      {value}
    </span>
  );
}

export function formatCmsDate(value: unknown): string {
  if (typeof value !== "string" || !value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateInputValue(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  return value.slice(0, 10);
}
