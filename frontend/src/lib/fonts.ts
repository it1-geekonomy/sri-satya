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
 * Helvetica Neue — designer-supplied (Linotype). Subset to Latin + ₹ and
 * converted to woff2. Weights shipped: Light 300, Roman 400 (+ Italic),
 * Medium 500, Bold 700. Original files in the designer's folder also include
 * UltraLight, Thin, Heavy, Black and other italics — add them here only when
 * a design actually uses them.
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
