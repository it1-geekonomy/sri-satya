"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type CmsSelectOption = {
  label: string;
  value: string;
};

type CmsSelectProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly CmsSelectOption[];
  disabled?: boolean;
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
};

export function CmsSelect({
  id,
  value,
  onChange,
  options,
  disabled = false,
  placeholder = "Select…",
  "aria-label": ariaLabel,
  className,
}: CmsSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          if (!disabled) setOpen((v) => !v);
        }}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 border border-[#d6d6d2] bg-white px-3 text-left font-45-light text-base text-[#202020] transition-colors sm:h-10",
          "focus:border-[#202020] focus:outline-none",
          disabled && "cursor-not-allowed opacity-60",
          open && "border-[#202020]",
        )}
      >
        <span className={cn("truncate", !selected && "text-[#8e8e8e]")}>
          {selected?.label ?? placeholder}
        </span>
        <svg
          viewBox="0 0 16 16"
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-[#626260] transition-transform",
            open && "rotate-180",
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto border border-[#e5e5e2] bg-white py-1 shadow-[0_8px_24px_rgba(32,32,32,0.12)]"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full cursor-pointer items-center px-3 py-2 text-left font-45-light text-base transition-colors",
                    active
                      ? "bg-[#6b1720] text-white"
                      : "text-[#202020] hover:bg-[#fafaf9]",
                  )}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}