import {
  CSS_PRECISION,
  MAX_VIEWPORT_PX,
  MIN_VIEWPORT_PX,
  ROOT_FONT_SIZE_PX,
} from "./constants";

const round = (n: number) => Number(n.toFixed(CSS_PRECISION));

export const pxToRem = (px: number) => round(px / ROOT_FONT_SIZE_PX);

/**
 * Linear interpolation between two px values across the viewport range,
 * returned as a rem-based CSS `clamp()` so it scales with user zoom.
 *
 *   fluid(16, 24) → "clamp(1rem, 0.8239rem + 0.7512vw, 1.5rem)"
 */
export function fluid(
  minPx: number,
  maxPx: number,
  minVw: number = MIN_VIEWPORT_PX,
  maxVw: number = MAX_VIEWPORT_PX,
): string {
  if (minPx === maxPx) return `${pxToRem(minPx)}rem`;

  const slope = (maxPx - minPx) / (maxVw - minVw);
  const interceptPx = minPx - slope * minVw;

  const lower = pxToRem(Math.min(minPx, maxPx));
  const upper = pxToRem(Math.max(minPx, maxPx));
  const preferred = `${pxToRem(interceptPx)}rem + ${round(slope * 100)}vw`;

  return `clamp(${lower}rem, ${preferred}, ${upper}rem)`;
}

/** Line height: unitless ratio passes through; a px pair becomes a fluid clamp. */
export function fluidLineHeight(value: readonly [number, number] | number): string {
  return typeof value === "number" ? String(value) : fluid(value[0], value[1]);
}
