import type { FontRole } from "@/lib/fonts";

/**
 * Typography specs — taken from the Figma "Final UI" page (desktop frames, 1920px).
 *
 *   size        [mobile, desktop] font size in px — desktop = Figma value.
 *               Mobile is a reference value; big styles are compressed further
 *               at runtime (see constants.ts — same rule as HCG).
 *   lineHeight  unitless ratio (Figma % ÷ 100, or Figma px ÷ font size)
 *   tracking    letter-spacing in em (Figma % ÷ 100, e.g. -2% → -0.02)
 *
 * Notes
 * - Figma has no saved text styles and ~80 size combinations; each variant
 *   below is the most-used value in its group (counts in `usage`). Fractional
 *   Figma sizes are rounded (70.43 → 70, 26.12 → 26, 17.83 → 18).
 * - Only desktop designs exist. Mobile reference sizes are estimates — adjust
 *   them as we build the responsive pages.
 * - Text set in Helvetica Now Display / Switzer / Manrope in Figma uses
 *   Helvetica Neue LT Std here (designer confirmed LT Std 45/55/65/75 only).
 * - Figma headings use 55 Roman (400), not Bold.
 * - Variant names follow the HCG project convention: numbered groups
 *   (display-1, heading-1…6, body-1…4, label-1…3, text-1, button-1, caption-1)
 *   where 1 is the largest in its group.
 */
export type TypographySpec = {
  family: FontRole;
  weight: number;
  size: readonly [min: number, max: number];
  /** Unitless line height (Figma % ÷ 100, or Figma px ÷ font size). */
  lineHeight: number;
  tracking?: number;
  transform?: "uppercase" | "lowercase" | "capitalize" | "none";
  /** Default HTML element when `as` isn't passed. */
  tag: keyof React.JSX.IntrinsicElements;
  /** Where Figma uses it — shown on the /fonts showcase. */
  usage: string;
};

export const TYPOGRAPHY_SPECS = {
  /* ── Headings · 55 Roman ─────────────────────────────────────────────── */
  "display-1": {
    family: "primary",
    weight: 400,
    size: [40, 88],
    lineHeight: 1.05, // Figma 92px / 88px
    tracking: -0.03,
    tag: "h1",
    usage: "Service page hero — 88 / 92px / -3%",
  },
  "heading-1": {
    family: "primary",
    weight: 400,
    size: [34, 70],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "h1",
    usage: "Section titles: Our Projects, Certifications — 70.43 / 150% / -2% (×24)",
  },
  "heading-2": {
    family: "primary",
    weight: 400,
    size: [32, 64],
    lineHeight: 1.5,
    tracking: 0,
    tag: "h2",
    usage: "CTA headings: Have a Project in Mind? — 64 / 150% / 0% (×7)",
  },
  "heading-3": {
    family: "primary",
    weight: 400,
    size: [30, 58],
    lineHeight: 1.16, // Figma 67px / 58px
    tracking: -0.03,
    tag: "h3",
    usage: "About the service, Related services — 54–58 / 64–67px / -3%",
  },
  "heading-4": {
    family: "primary",
    weight: 400,
    size: [26, 42],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "h4",
    usage: "Project titles: FOXCONN INDUSTRIAL FACILITY — 42 / 150% / -2% (×10)",
  },
  "heading-5": {
    family: "primary",
    weight: 400,
    size: [22, 32],
    lineHeight: 1.2,
    tracking: 0.01,
    tag: "h5",
    usage: "Process steps: PLANNING & SITE ASSESSMENT — 32 / 120% / 1%",
  },
  "heading-6": {
    family: "primary",
    weight: 400,
    size: [20, 26],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "h6",
    usage: "Project card titles: FOXCONN ELEPHANT PROJECT — 26.12 / 150% / -2% (×22)",
  },

  /* ── Body · 45 Light ─────────────────────────────────────────────────── */
  "body-1": {
    family: "secondary",
    weight: 300,
    size: [18, 25],
    lineHeight: 1.56, // Figma 39px / 25px
    tracking: 0,
    tag: "p",
    usage: "Intro paragraphs on service pages — 25 / 39px / 0%",
  },
  "body-2": {
    family: "secondary",
    weight: 300,
    size: [16, 20],
    lineHeight: 1.5,
    tracking: 0.04,
    tag: "p",
    usage: "Default paragraph — 20 / 150% / 4% (×30+)",
  },
  "body-3": {
    family: "secondary",
    weight: 300,
    size: [15, 18],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "p",
    usage: "Card descriptions — 18.12 / 150% / -2% (×14)",
  },
  "body-4": {
    family: "secondary",
    weight: 300,
    size: [13, 14],
    lineHeight: 1.45,
    tracking: 0,
    tag: "p",
    usage: "Address, privacy note, footer copyright — 13–14 / 145%",
  },

  /* ── UI · 55 Roman / 65 Medium / 75 Bold ─────────────────────────────── */
  "label-1": {
    family: "secondary",
    weight: 400,
    size: [16, 20],
    lineHeight: 1.5,
    tracking: 0.05,
    tag: "span",
    usage: "Footer headings (QUICK LINKS), form labels — 20 / 150% / 5% (×24)",
  },
  "label-2": {
    family: "secondary",
    weight: 500,
    size: [13, 16],
    lineHeight: 1.2,
    tracking: 0.24,
    transform: "uppercase",
    tag: "span",
    usage: "Section eyebrows: ABOUT US, OUR PROCESS — 16 / auto / 24% / UPPER (×19)",
  },
  "label-3": {
    family: "secondary",
    weight: 700,
    size: [12, 15],
    lineHeight: 1.5,
    tracking: 0.06,
    transform: "uppercase",
    tag: "span",
    usage: "Client tags: FOXCONN — 15 / 150% / 6% / UPPER (×48)",
  },
  "text-1": {
    family: "secondary",
    weight: 400,
    size: [16, 18],
    lineHeight: 1.2,
    tracking: 0.04,
    transform: "uppercase",
    tag: "span",
    usage: "Navbar links — 17.83 / auto / 4% / UPPER (×42)",
  },
  "button-1": {
    family: "secondary",
    weight: 400,
    size: [14, 15],
    lineHeight: 1.2,
    tracking: 0.02,
    transform: "uppercase",
    tag: "span",
    usage: "Buttons & links: Read more, Discuss the project — 15 / auto / 2% / UPPER (×41)",
  },
  "caption-1": {
    family: "secondary",
    weight: 400,
    size: [11, 12],
    lineHeight: 1.5,
    tracking: 0.04,
    transform: "uppercase",
    tag: "span",
    usage: "Meta labels: CLIENT NAME: — 12 / 150% / 4% / UPPER (×44)",
  },
} as const satisfies Record<string, TypographySpec>;

export type TypographyVariant = keyof typeof TYPOGRAPHY_SPECS;
