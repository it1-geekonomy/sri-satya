import type { CSSProperties } from "react";
import { FONT_ROLES } from "@/lib/fonts";
import { TYPO_VARS } from "./constants";
import { getBreakpointFontSizes, type FluidSizes } from "./fluid";
import { TYPOGRAPHY_SPECS, type TypographySpec, type TypographyVariant } from "./specs";

export type ResolvedTypography = {
  variant: TypographyVariant;
  spec: TypographySpec;
  /** CSS custom properties consumed by `[data-typo-fluid]` in globals.css. */
  style: CSSProperties;
  /** Per-breakpoint sizes (rem strings + px numbers). */
  sizes: FluidSizes;
  /** Human-readable computed values. */
  css: {
    fontFamily: string;
    lineHeight: string;
    fontWeight: number;
    letterSpacing: string;
    textTransform: string;
  };
};

function resolve(variant: TypographyVariant): ResolvedTypography {
  const spec: TypographySpec = TYPOGRAPHY_SPECS[variant];
  const sizes = getBreakpointFontSizes(spec.size[0], spec.size[1]);

  const css = {
    fontFamily: FONT_ROLES[spec.family],
    lineHeight: String(spec.lineHeight),
    fontWeight: spec.weight,
    letterSpacing: spec.tracking ? `${spec.tracking}em` : "normal",
    textTransform: spec.transform ?? "none",
  };

  const style = {
    [TYPO_VARS.fontFamily]: css.fontFamily,
    [TYPO_VARS.sizeBase]: sizes.base,
    [TYPO_VARS.sizeSm]: sizes.sm,
    [TYPO_VARS.sizeMd]: sizes.md,
    [TYPO_VARS.clamp]: sizes.clamp,
    [TYPO_VARS.lineHeight]: css.lineHeight,
    [TYPO_VARS.fontWeight]: String(css.fontWeight),
    [TYPO_VARS.letterSpacing]: css.letterSpacing,
    [TYPO_VARS.textTransform]: css.textTransform,
  } as CSSProperties;

  return { variant, spec, style, sizes, css };
}

/** Pre-computed once at module load — zero runtime cost per render. */
export const TYPOGRAPHY_REGISTRY = Object.fromEntries(
  (Object.keys(TYPOGRAPHY_SPECS) as TypographyVariant[]).map((v) => [v, resolve(v)]),
) as Record<TypographyVariant, ResolvedTypography>;

export const TYPOGRAPHY_VARIANTS = Object.keys(TYPOGRAPHY_SPECS) as TypographyVariant[];

export function getTypography(variant: TypographyVariant): ResolvedTypography {
  return TYPOGRAPHY_REGISTRY[variant];
}
