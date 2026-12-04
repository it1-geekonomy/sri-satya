import localFont from "next/font/local";

/**
 * Font registry — single source of truth for every font family in the app.
 *
 * Each family is loaded once here and exposed as a CSS variable on <html>
 * (see app/layout.tsx). globals.css maps those variables onto two semantic
 * roles that Tailwind and the type scale use:
 *
 *   --font-primary   → headings / display   (class: font-primary)
 *   --font-secondary → body / UI            (class: font-secondary)
 *
 * Adding a family: drop the .woff2 files in src/app/Fonts/<Family>/, add a
 * localFont() (or next/font/google) instance below with its own `variable`,
 * add it to `fontInstances`, then point a role at it in globals.css.
 */

/**
 * Helvetica Neue LT Std — designer-supplied (Adobe/Linotype), matching the
 * "Helvetica Neue LT Std" family used in Figma. Converted from .otf to woff2.
 * Styles shipped (Linotype numbering): 45 Light 300, 55 Roman 400,
 * 56 Italic 400, 65 Medium 500, 75 Bold 700. The designer's folder also has
 * Ultra Light, Thin, Heavy, Black, Condensed and Extended cuts — add them
 * only when a design uses them. Note: this family has no ₹ glyph; ₹ falls
 * back to the next font in the stack.
 */
export const helveticaNeue = localFont({
  src: [
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-45Light.woff2", weight: "300", style: "normal" },
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-55Roman.woff2", weight: "400", style: "normal" },
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-56Italic.woff2", weight: "400", style: "italic" },
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-65Medium.woff2", weight: "500", style: "normal" },
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-75Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--ff-helvetica-neue",
  display: "swap",
  fallback: ["Helvetica", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

/*
 * Google font from Figma (example):
 *
 *   import { Inter } from "next/font/google";
 *   export const inter = Inter({ subsets: ["latin"], variable: "--ff-inter", display: "swap" });
 */

/**
 * Switzer — Indian Type Foundry (Fontshare, free commercial licence).
 * Figma: navbar links (Regular 400, Medium 500 for the active link).
 */
export const switzer = localFont({
  src: [
    { path: "../app/Fonts/Switzer/Switzer-Regular.woff2", weight: "400", style: "normal" },
    { path: "../app/Fonts/Switzer/Switzer-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--ff-switzer",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

/**
 * Manrope — open source (SIL OFL). Figma: footer copyright line (Regular 400).
 * Not preloaded: it is only used at the bottom of the page.
 */
export const manrope = localFont({
  src: [{ path: "../app/Fonts/Manrope/Manrope-Regular.woff2", weight: "400", style: "normal" }],
  variable: "--ff-manrope",
  display: "swap",
  preload: false,
  fallback: ["Arial", "sans-serif"],
});

const fontInstances = [helveticaNeue, switzer, manrope];

/** Space-separated class list that sets every font CSS variable. Apply on <html>. */
export const fontVariables = fontInstances.map((f) => f.variable).join(" ");

/** Semantic font roles used by the type scale and Tailwind utilities. */
export const FONT_ROLES = {
  primary: "var(--font-primary)",
  secondary: "var(--font-secondary)",
} as const;

export type FontRole = keyof typeof FONT_ROLES;
