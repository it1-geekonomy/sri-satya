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
    { path: "../app/Fonts/HelveticaNeue/HelveticaNeue-Light.woff2", weight: "300", style: "normal" },
    { path: "../app/Fonts/HelveticaNeue/HelveticaNeue-Roman.woff2", weight: "400", style: "normal" },
    { path: "../app/Fonts/HelveticaNeue/HelveticaNeue-Italic.woff2", weight: "400", style: "italic" },
    { path: "../app/Fonts/HelveticaNeue/HelveticaNeue-Medium.woff2", weight: "500", style: "normal" },
    { path: "../app/Fonts/HelveticaNeue/HelveticaNeue-Bold.woff2", weight: "700", style: "normal" },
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

const fontInstances = [helveticaNeue];

/** Space-separated class list that sets every font CSS variable. Apply on <html>. */
export const fontVariables = fontInstances.map((f) => f.variable).join(" ");

/** Semantic font roles used by the type scale and Tailwind utilities. */
export const FONT_ROLES = {
  primary: "var(--font-primary)",
  secondary: "var(--font-secondary)",
} as const;

export type FontRole = keyof typeof FONT_ROLES;
