import {
  createElement,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

/**
 * Fluid type viewports — size scales continuously across all widths in this
 * range (not “mobile + desktop” breakpoints). Figma token = max @ MAX width.
 */
const MIN_VIEWPORT_PX = 320;
const MAX_VIEWPORT_PX = 1920;
const ROOT_FONT_PX = 16;

const pxToRem = (px: number) => Math.round((px / ROOT_FONT_PX) * 10000) / 10000;

type TypeScale = "display" | "heading" | "body" | "ui";

/** How far each group scales down on narrow viewports (tuned to Figma ratios). */
const MIN_SIZE_RATIO: Record<TypeScale, number> = {
  display: 0.37,
  heading: 0.4,
  body: 0.76,
  ui: 0.8,
};

const MIN_SIZE_FLOOR_PX: Record<TypeScale, number> = {
  display: 28,
  heading: 18,
  body: 13,
  ui: 11,
};

function minFontSizePx(figmaSizePx: number, scale: TypeScale): number {
  const scaled = figmaSizePx * MIN_SIZE_RATIO[scale];
  return Math.max(MIN_SIZE_FLOOR_PX[scale], Math.round(scaled * 10) / 10);
}

/**
 * `clamp(min, preferred, max)` — grows linearly with viewport between
 * MIN_VIEWPORT_PX and MAX_VIEWPORT_PX. One Figma px token → every screen size.
 */
function fluidFontSize(figmaSizePx: number, scale: TypeScale): string {
  const minPx = minFontSizePx(figmaSizePx, scale);
  const maxPx = figmaSizePx;

  if (minPx >= maxPx) return `${pxToRem(maxPx)}rem`;

  const slope = (maxPx - minPx) / (MAX_VIEWPORT_PX - MIN_VIEWPORT_PX);
  const interceptPx = minPx - slope * MIN_VIEWPORT_PX;
  const slopeVw = Math.round(slope * 100 * 10000) / 10000;

  return `clamp(${pxToRem(minPx)}rem, ${pxToRem(interceptPx)}rem + ${slopeVw}vw, ${pxToRem(maxPx)}rem)`;
}

function scaleForVariant(key: string): TypeScale {
  if (key.startsWith("display")) return "display";
  if (key.startsWith("heading")) return "heading";
  if (key.startsWith("body")) return "body";
  return "ui";
}

type VariantDef = {
  /** Single Figma font size (px) at 1920px frame width */
  size: number;
  tag: ElementType;
  className: string;
};

/**
 * Figma "Final UI" — one `size` per variant (desktop px). Responsiveness is
 * automatic via `fluidFontSize`; do not add breakpoint text-* classes.
 */
const VARIANT_DEFS = {
  "display-1": {
    size: 88,
    tag: "h1",
    className: "font-primary font-normal leading-[1.05] tracking-[-0.03em] text-balance text-pretty",
  },
  "heading-1": {
    size: 70,
    tag: "h1",
    className: "font-primary font-normal leading-[1.5] tracking-[-0.02em] text-balance text-pretty",
  },
  "heading-2": {
    size: 64,
    tag: "h2",
    className: "font-primary font-normal leading-[1.5] text-balance text-pretty",
  },
  "heading-3": {
    size: 58,
    tag: "h3",
    className: "font-primary font-normal leading-[1.16] tracking-[-0.03em] text-balance text-pretty",
  },
  "heading-4": {
    size: 42,
    tag: "h4",
    className: "font-primary font-normal leading-[1.5] tracking-[-0.02em] text-balance text-pretty",
  },
  "heading-5": {
    size: 32,
    tag: "h5",
    className: "font-primary font-normal leading-[1.2] tracking-[0.01em] text-balance text-pretty",
  },
  "heading-6": {
    size: 26,
    tag: "h6",
    className: "font-primary font-normal leading-[1.5] tracking-[-0.02em] text-balance text-pretty",
  },
  "body-1": {
    size: 25,
    tag: "p",
    className: "font-secondary font-light leading-[1.56] text-pretty",
  },
  body: {
    size: 16,
    tag: "p",
    className: "font-secondary font-light leading-[1.5] tracking-[0.04em] text-pretty",
  },
  "body-2": {
    size: 20,
    tag: "p",
    className: "font-secondary font-light leading-[1.5] tracking-[0.04em] text-pretty",
  },
  "body-3": {
    size: 18,
    tag: "p",
    className: "font-secondary font-light leading-[1.5] tracking-[-0.02em] text-pretty",
  },
  "body-4": {
    size: 14,
    tag: "p",
    className: "font-secondary font-light leading-[1.45] text-pretty",
  },
  "label-1": {
    size: 20,
    tag: "span",
    className: "font-secondary font-normal leading-[1.5] tracking-[0.05em] text-pretty",
  },
  "label-2": {
    size: 16,
    tag: "span",
    className: "font-secondary font-medium leading-[1.2] tracking-[0.24em] uppercase text-pretty",
  },
  "label-3": {
    size: 15,
    tag: "span",
    className: "font-secondary font-bold leading-[1.5] tracking-[0.06em] uppercase text-pretty",
  },
  "text-1": {
    size: 18,
    tag: "span",
    // Figma: navbar links — Switzer Regular 17.83 / auto / 4% / UPPER
    className: "font-switzer font-normal leading-[1.2] tracking-[0.04em] uppercase text-pretty",
  },
  "button-1": {
    size: 15,
    tag: "span",
    className: "font-secondary font-normal leading-[1.2] tracking-[0.02em] uppercase text-pretty",
  },
  "caption-1": {
    size: 12,
    tag: "span",
    className: "font-secondary font-normal leading-[1.5] tracking-[0.04em] uppercase text-pretty",
  },
  "caption-2": {
    size: 16,
    tag: "p",
    // Figma: footer copyright — Manrope Regular 16 / 27.68px / 0%
    className: "font-manrope font-normal leading-[1.73] text-pretty",
  },
  "caption-3": {
    size: 9,
    tag: "span",
    // Figma: CTA label — Helvetica Now Display Bold 9.44 (kept at 9) / 150% / 40% / UPPER
    className: "font-secondary font-bold leading-[1.5] tracking-[0.4em] uppercase text-pretty",
  },
} as const satisfies Record<string, VariantDef>;

export type TypographyVariant = keyof typeof VARIANT_DEFS;

type ResolvedVariant = {
  tag: ElementType;
  className: string;
  fontSize: string;
};

const VARIANTS = Object.fromEntries(
  (Object.keys(VARIANT_DEFS) as TypographyVariant[]).map((key) => {
    const def = VARIANT_DEFS[key];
    const scale = scaleForVariant(key);
    return [
      key,
      {
        tag: def.tag,
        className: def.className,
        fontSize: fluidFontSize(def.size, scale),
      },
    ];
  }),
) as Record<TypographyVariant, ResolvedVariant>;

type OwnProps<T extends ElementType> = {
  variant?: TypographyVariant;
  as?: T;
  className?: string;
  children?: ReactNode;
};

export type TypographyProps<T extends ElementType = "p"> = OwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof OwnProps<T>>;

/**
 * True for font family / weight / style classes (font-primary, font-light,
 * font-45-light, md:font-bold…). Font size classes are text-*, not font-*.
 */
const isFontClass = (cls: string) => /^font-/.test(cls.slice(cls.lastIndexOf(":") + 1));

/**
 * Variant classes, minus its font classes when the caller passes their own
 * font (e.g. className="font-55-roman"), so the Figma font always wins —
 * two font classes on one element would otherwise conflict unpredictably.
 */
function variantClasses(variantClassName: string, className?: string): string {
  const hasFontOverride = className?.split(/\s+/).some(isFontClass) ?? false;
  if (!hasFontOverride) return variantClassName;
  return variantClassName
    .split(/\s+/)
    .filter((cls) => !isFontClass(cls))
    .join(" ");
}

export function Typography<T extends ElementType = "p">({
  children,
  variant = "body-2",
  as,
  className,
  style,
  ...rest
}: TypographyProps<T>) {
  const config = VARIANTS[variant];
  const Component: ElementType = as ?? config.tag;

  return createElement(
    Component,
    {
      className: cn(variantClasses(config.className, className), className),
      style: { fontSize: config.fontSize, ...style },
      ...rest,
    },
    children,
  );
}