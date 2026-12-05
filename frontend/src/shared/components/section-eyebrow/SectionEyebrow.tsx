import type { ReactNode } from "react";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";

type SectionEyebrowProps = {
  children: ReactNode;
  /** `dark` = black text (light backgrounds), `light` = white text (dark backgrounds). */
  tone?: "dark" | "light";
  /** Figma "Case" for this label: Title → "capitalize", Uppercase → "uppercase". */
  textCase?: "capitalize" | "uppercase";
  className?: string;
};

/**
 * Small red square + label above section headings ("WHO WE ARE", "OUR CREDENTIALS"…).
 * Figma: Helvetica Neue LT Std · 55 Roman · 16px · line height auto · letter spacing 24%.
 */
export function SectionEyebrow({ children, tone = "dark", textCase = "capitalize", className }: SectionEyebrowProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span aria-hidden className="size-4 shrink-0 bg-[#6b1720]" />
      <Typography
        variant="label-2"
        as="p"
        className={cn("font-55-roman", textCase, tone === "light" ? "text-[#ffffff]" : "text-[#000000]")}
      >
        {children}
      </Typography>
    </div>
  );
}
