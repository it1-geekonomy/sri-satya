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
 * Helvetica Neue LT Std — designer-supplied (Adobe/Linotype), the full family
 * from the designer's "Helvetica Neue LT Std" folder (50 styles), converted
 * from .otf to woff2. Split into four families by width:
 *
 *   helveticaNeueLTStd          normal width  → font-primary / font-secondary
 *   helveticaNeueLTStdCondensed narrow        → font-condensed
 *   helveticaNeueLTStdExtended  wide          → font-extended
 *   helveticaNeueLTStdOutline   75 Bold Outline → font-outline
 *
 * Weights follow the Linotype numbers (the files' own weight values put
 * Ultra Light above Thin, which would break the order):
 *   2x Ultra Light 100 · 3x Thin 200 · 4x Light 300 · 5x Roman 400
 *   6x Medium 500 · 7x Bold 700 · 8x Heavy 800 · 9x Black 900 · 107 Extra Black 950
 *   → Tailwind: font-thin, font-extralight, font-light, font-normal,
 *     font-medium, font-bold, font-extrabold, font-black, font-[950]
 * Italic / Oblique styles load with `italic`.
 *
 * preload: false — Next.js preloads every file of a family together, so
 * preloading would make every page download all of them. Without preload the
 * browser downloads only the styles a page actually uses.
 * Note: this family has no ₹ glyph; ₹ falls back to the next font in the stack.
 */
export const helveticaNeueLTStd = localFont({
  src: [
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-25UltraLight.woff2", weight: "100", style: "normal" }, // 25 Ultra Light
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-26UltraLightItalic.woff2", weight: "100", style: "italic" }, // 26 Ultra Light Italic
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-35Thin.woff2", weight: "200", style: "normal" }, // 35 Thin
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-36ThinItalic.woff2", weight: "200", style: "italic" }, // 36 Thin Italic
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-45Light.woff2", weight: "300", style: "normal" }, // 45 Light
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-46LightItalic.woff2", weight: "300", style: "italic" }, // 46 Light Italic
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-55Roman.woff2", weight: "400", style: "normal" }, // 55 Roman
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-56Italic.woff2", weight: "400", style: "italic" }, // 56 Italic
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-65Medium.woff2", weight: "500", style: "normal" }, // 65 Medium
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-66MediumItalic.woff2", weight: "500", style: "italic" }, // 66 Medium Italic
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-75Bold.woff2", weight: "700", style: "normal" }, // 75 Bold
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-76BoldItalic.woff2", weight: "700", style: "italic" }, // 76 Bold Italic
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-85Heavy.woff2", weight: "800", style: "normal" }, // 85 Heavy
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-86HeavyItalic.woff2", weight: "800", style: "italic" }, // 86 Heavy Italic
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-95Black.woff2", weight: "900", style: "normal" }, // 95 Black
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-96BlackItalic.woff2", weight: "900", style: "italic" }, // 96 Black Italic
  ],
  variable: "--ff-helvetica-neue",
  display: "swap",
  preload: false,
  fallback: ["Helvetica", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const helveticaNeueLTStdCondensed = localFont({
  src: [
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-27UltraLightCondensed.woff2", weight: "100", style: "normal" }, // 27 Ultra Light Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-27UltraLightCondensedOblique.woff2", weight: "100", style: "italic" }, // 27 Ultra Light Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-37ThinCondensed.woff2", weight: "200", style: "normal" }, // 37 Thin Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-37ThinCondensedOblique.woff2", weight: "200", style: "italic" }, // 37 Thin Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-47LightCondensed.woff2", weight: "300", style: "normal" }, // 47 Light Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-47LightCondensedOblique.woff2", weight: "300", style: "italic" }, // 47 Light Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-57Condensed.woff2", weight: "400", style: "normal" }, // 57 Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-57CondensedOblique.woff2", weight: "400", style: "italic" }, // 57 Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-67MediumCondensed.woff2", weight: "500", style: "normal" }, // 67 Medium Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-67MediumCondensedOblique.woff2", weight: "500", style: "italic" }, // 67 Medium Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-77BoldCondensed.woff2", weight: "700", style: "normal" }, // 77 Bold Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-77BoldCondensedOblique.woff2", weight: "700", style: "italic" }, // 77 Bold Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-87HeavyCondensed.woff2", weight: "800", style: "normal" }, // 87 Heavy Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-87HeavyCondensedOblique.woff2", weight: "800", style: "italic" }, // 87 Heavy Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-97BlackCondensed.woff2", weight: "900", style: "normal" }, // 97 Black Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-97BlackCondensedOblique.woff2", weight: "900", style: "italic" }, // 97 Black Condensed Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-107ExtraBlackCondensed.woff2", weight: "950", style: "normal" }, // 107 Extra Black Condensed
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-107ExtraBlackCondensedOblique.woff2", weight: "950", style: "italic" }, // 107 Extra Black Condensed Oblique
  ],
  variable: "--ff-helvetica-neue-condensed",
  display: "swap",
  preload: false,
  fallback: ["Arial Narrow", "Arial", "sans-serif"],
});

export const helveticaNeueLTStdExtended = localFont({
  src: [
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-23UltraLightExtended.woff2", weight: "100", style: "normal" }, // 23 Ultra Light Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-23UltraLightExtendedOblique.woff2", weight: "100", style: "italic" }, // 23 Ultra Light Extended Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-33ThinExtended.woff2", weight: "200", style: "normal" }, // 33 Thin Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-33ThinExtendedOblique.woff2", weight: "200", style: "italic" }, // 33 Thin Extended Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-43LightExtended.woff2", weight: "300", style: "normal" }, // 43 Light Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-43LightExtendedOblique.woff2", weight: "300", style: "italic" }, // 43 Light Extended Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-53Extended.woff2", weight: "400", style: "normal" }, // 53 Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-63MediumExtended.woff2", weight: "500", style: "normal" }, // 63 Medium Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-63MediumExtendedOblique.woff2", weight: "500", style: "italic" }, // 63 Medium Extended Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-73BoldExtended.woff2", weight: "700", style: "normal" }, // 73 Bold Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-73BoldExtendedOblique.woff2", weight: "700", style: "italic" }, // 73 Bold Extended Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-83HeavyExtended.woff2", weight: "800", style: "normal" }, // 83 Heavy Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-83HeavyExtendedOblique.woff2", weight: "800", style: "italic" }, // 83 Heavy Extended Oblique
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-93BlackExtended.woff2", weight: "900", style: "normal" }, // 93 Black Extended
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-93BlackExtendedOblique.woff2", weight: "900", style: "italic" }, // 93 Black Extended Oblique
  ],
  variable: "--ff-helvetica-neue-extended",
  display: "swap",
  preload: false,
  fallback: ["Arial", "sans-serif"],
});

export const helveticaNeueLTStdOutline = localFont({
  src: [
    { path: "../app/Fonts/HelveticaNeueLTStd/HelveticaNeueLTStd-75BoldOutline.woff2", weight: "700", style: "normal" }, // 75 Bold Outline
  ],
  variable: "--ff-helvetica-neue-outline",
  display: "swap",
  preload: false,
  fallback: ["Arial", "sans-serif"],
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

const fontInstances = [
  helveticaNeueLTStd,
  helveticaNeueLTStdCondensed,
  helveticaNeueLTStdExtended,
  helveticaNeueLTStdOutline,
  switzer,
  manrope,
];

/** Space-separated class list that sets every font CSS variable. Apply on <html>. */
export const fontVariables = fontInstances.map((f) => f.variable).join(" ");

/** Semantic font roles used by the type scale and Tailwind utilities. */
export const FONT_ROLES = {
  primary: "var(--font-primary)",
  secondary: "var(--font-secondary)",
} as const;

export type FontRole = keyof typeof FONT_ROLES;
