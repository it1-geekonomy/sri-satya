import {
  CSS_PRECISION,
  FIXED_MD_RATIO,
  FIXED_SM_RATIO,
  MAX_VIEWPORT_PX,
  MIN_VIEWPORT_PX,
  MOBILE_SCALE_BODY,
  MOBILE_SCALE_DISPLAY,
  MOBILE_SCALE_HEADING,
  ROOT_FONT_SIZE_PX,
} from "./constants";

const round = (n: number) => Number(n.toFixed(CSS_PRECISION));

export const pxToRem = (px: number) => round(px / ROOT_FONT_SIZE_PX);

/** Effective mobile size — larger desktop styles compress more on small screens (HCG rule). */
export function resolveMobilePx(mobilePx: number, desktopPx: number): number {
  let scale = 1;
  if (desktopPx >= 55) scale = MOBILE_SCALE_DISPLAY;
  else if (desktopPx >= 38) scale = MOBILE_SCALE_HEADING;
  else if (desktopPx >= 22) scale = MOBILE_SCALE_BODY;
  return Math.round(mobilePx * scale * 10) / 10;
}

/**
 * rem-based clamp() that grows linearly from `minPx` at MIN_VIEWPORT_PX to
 * `maxPx` at MAX_VIEWPORT_PX. Used from the lg breakpoint up.
 */
export function fluid(minPx: number, maxPx: number): string {
  if (minPx === maxPx) return `${pxToRem(minPx)}rem`;
  const slope = (maxPx - minPx) / (MAX_VIEWPORT_PX - MIN_VIEWPORT_PX);
  const interceptPx = minPx - slope * MIN_VIEWPORT_PX;
  return `clamp(${pxToRem(minPx)}rem, ${pxToRem(interceptPx)}rem + ${round(slope * 100)}vw, ${pxToRem(maxPx)}rem)`;
}

export type FluidSizes = {
  base: string;
  sm: string;
  md: string;
  clamp: string;
  px: { base: number; sm: number; md: number; max: number };
};

/** Font sizes per breakpoint: fixed base / sm / md, fluid clamp from lg. */
export function getBreakpointFontSizes(mobilePx: number, desktopPx: number): FluidSizes {
  const base = resolveMobilePx(mobilePx, desktopPx);
  const sm = Math.round(base + (desktopPx - base) * FIXED_SM_RATIO);
  const md = Math.round(base + (desktopPx - base) * FIXED_MD_RATIO);

  return {
    base: `${pxToRem(base)}rem`,
    sm: `${pxToRem(sm)}rem`,
    md: `${pxToRem(md)}rem`,
    clamp: fluid(base, desktopPx),
    px: { base, sm, md, max: desktopPx },
  };
}
