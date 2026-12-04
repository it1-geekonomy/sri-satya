/**
 * Responsive type behaviour — same system as the HCG project:
 *
 *   < 640px      fixed  mobile size (spec mobile × MOBILE_SCALE_*)
 *   640–767px    fixed  mobile + 8%  of the gap to desktop
 *   768–1023px   fixed  mobile + 28% of the gap to desktop
 *   ≥ 1024px     fluid  clamp() between the 375px and 1920px sizes
 *
 * Desktop matches the Sri Satya Figma frames (1920). HCG uses 1440 because its
 * Figma frames are 1440 wide.
 */
export const MIN_VIEWPORT_PX = 375;
export const MAX_VIEWPORT_PX = 1920; // Figma desktop frame width

/** Browser root font size — used to convert px specs to rem (respects user zoom). */
export const ROOT_FONT_SIZE_PX = 16;

/** Breakpoints for the fixed steps (match Tailwind sm / md / lg). */
export const BREAKPOINT_SM = 640;
export const BREAKPOINT_MD = 768;
export const BREAKPOINT_LG = 1024;

/** How far toward the desktop size the fixed sm / md steps go. */
export const FIXED_SM_RATIO = 0.08;
export const FIXED_MD_RATIO = 0.28;

/**
 * Mobile compression by desktop size — big display/headings shrink more on
 * phones. Spec mobile values stay as reference; these apply at runtime.
 *   desktop ≥ 55px → ×0.82 · ≥ 38px → ×0.88 · ≥ 22px → ×0.93 · smaller → ×1
 */
export const MOBILE_SCALE_DISPLAY = 0.82;
export const MOBILE_SCALE_HEADING = 0.88;
export const MOBILE_SCALE_BODY = 0.93;

/** Decimal places kept in generated CSS values. */
export const CSS_PRECISION = 4;

/** Attribute that opts an element into the fluid type rules in globals.css. */
export const TYPO_FLUID_ATTR = "data-typo-fluid";

/** CSS custom properties written per element and read by `[data-typo-fluid]`. */
export const TYPO_VARS = {
  fontFamily: "--typo-ff",
  sizeBase: "--typo-size-base",
  sizeSm: "--typo-size-sm",
  sizeMd: "--typo-size-md",
  clamp: "--typo-clamp",
  lineHeight: "--typo-lh",
  fontWeight: "--typo-fw",
  letterSpacing: "--typo-ls",
  textTransform: "--typo-tt",
} as const;
