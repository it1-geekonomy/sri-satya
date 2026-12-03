/**
 * Viewport range over which every fluid value interpolates.
 * Below MIN the min size is used; above MAX the max size is used.
 * Desktop matches the Figma frames (1920). No mobile frames exist yet, so the
 * mobile end is a standard 375 until the designer supplies mobile designs.
 */
export const MIN_VIEWPORT_PX = 375;
export const MAX_VIEWPORT_PX = 1920; // Figma desktop frame width

/** Browser root font size — used to convert px specs to rem (respects user zoom). */
export const ROOT_FONT_SIZE_PX = 16;

/** Decimal places kept in generated CSS values. */
export const CSS_PRECISION = 4;

/** Attribute that opts an element into the fluid type rules in globals.css. */
export const TYPO_FLUID_ATTR = "data-typo-fluid";

/** CSS custom properties written per element and read by `[data-typo-fluid]`. */
export const TYPO_VARS = {
  fontFamily: "--typo-ff",
  fontSize: "--typo-fs",
  lineHeight: "--typo-lh",
  fontWeight: "--typo-fw",
  letterSpacing: "--typo-ls",
  textTransform: "--typo-tt",
} as const;
