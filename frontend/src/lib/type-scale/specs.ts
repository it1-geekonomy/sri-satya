import type { FontRole } from "@/lib/fonts";

/**
 * Typography specs — taken from the Figma "Final UI" page (desktop frames, 1920px).
 *
 *   size        [mobile, desktop] font size in px — desktop = Figma value
 *   lineHeight  [mobile, desktop] in px, or a unitless ratio (Figma % ÷ 100)
 *   tracking    letter-spacing in em (Figma % ÷ 100, e.g. -2% → -0.02)
 *
 * Notes
 * - Figma has no saved text styles and ~80 size combinations; each variant
 *   below is the most-used value in its group (counts in `usage`). Fractional
 *   Figma sizes are rounded (70.43 → 70, 26.12 → 26, 17.83 → 18).
 * - Only desktop designs exist. Mobile sizes are scaled down proportionally,
 *   with body text kept ≥ 15px — adjust them as we build the responsive pages.
 * - Text set in Helvetica Now Display / Switzer / Manrope in Figma uses
 *   Helvetica Neue LT Std here (designer confirmed LT Std 45/55/65/75 only).
 * - Figma headings use 55 Roman (400), not Bold.
 */
export type TypographySpec = {
  family: FontRole;
  weight: number;
  size: readonly [min: number, max: number];
  lineHeight: readonly [min: number, max: number] | number;
  tracking?: number;
  transform?: "uppercase" | "lowercase" | "capitalize" | "none";
  /** Default HTML element when `as` isn't passed. */
  tag: keyof React.JSX.IntrinsicElements;
  /** Where Figma uses it — shown on the /fonts showcase. */
  usage: string;
};

export const TYPOGRAPHY_SPECS = {
  /* ── Headings · 55 Roman ─────────────────────────────────────────────── */
  display: {
    family: "primary",
    weight: 400,
    size: [40, 88],
    lineHeight: [42, 92],
    tracking: -0.03,
    tag: "h1",
    usage: "Service page hero — 88 / 92px / -3%",
  },
  h1: {
    family: "primary",
    weight: 400,
    size: [34, 70],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "h1",
    usage: "Section titles: Our Projects, Certifications — 70.43 / 150% / -2% (×24)",
  },
  h2: {
    family: "primary",
    weight: 400,
    size: [32, 64],
    lineHeight: 1.5,
    tracking: 0,
    tag: "h2",
    usage: "CTA headings: Have a Project in Mind? — 64 / 150% / 0% (×7)",
  },
  h3: {
    family: "primary",
    weight: 400,
    size: [30, 58],
    lineHeight: [35, 67],
    tracking: -0.03,
    tag: "h3",
    usage: "About the service, Related services — 54–58 / 64–67px / -3%",
  },
  h4: {
    family: "primary",
    weight: 400,
    size: [26, 42],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "h4",
    usage: "Project titles: FOXCONN INDUSTRIAL FACILITY — 42 / 150% / -2% (×10)",
  },
  h5: {
    family: "primary",
    weight: 400,
    size: [22, 32],
    lineHeight: 1.2,
    tracking: 0.01,
    tag: "h5",
    usage: "Process steps: PLANNING & SITE ASSESSMENT — 32 / 120% / 1%",
  },
  h6: {
    family: "primary",
    weight: 400,
    size: [20, 26],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "h6",
    usage: "Project card titles: FOXCONN ELEPHANT PROJECT — 26.12 / 150% / -2% (×22)",
  },

  /* ── Body · 45 Light ─────────────────────────────────────────────────── */
  "body-lg": {
    family: "secondary",
    weight: 300,
    size: [18, 25],
    lineHeight: [28, 39],
    tracking: 0,
    tag: "p",
    usage: "Intro paragraphs on service pages — 25 / 39px / 0%",
  },
  body: {
    family: "secondary",
    weight: 300,
    size: [16, 20],
    lineHeight: 1.5,
    tracking: 0.04,
    tag: "p",
    usage: "Default paragraph — 20 / 150% / 4% (×30+)",
  },
  "body-sm": {
    family: "secondary",
    weight: 300,
    size: [15, 18],
    lineHeight: 1.5,
    tracking: -0.02,
    tag: "p",
    usage: "Card descriptions — 18.12 / 150% / -2% (×14)",
  },
  small: {
    family: "secondary",
    weight: 300,
    size: [13, 14],
    lineHeight: 1.45,
    tracking: 0,
    tag: "p",
    usage: "Address, privacy note, footer copyright — 13–14 / 145%",
  },

  /* ── UI · 55 Roman / 65 Medium / 75 Bold ─────────────────────────────── */
  label: {
    family: "secondary",
    weight: 400,
    size: [16, 20],
    lineHeight: 1.5,
    tracking: 0.05,
    tag: "span",
    usage: "Footer headings (QUICK LINKS), form labels — 20 / 150% / 5% (×24)",
  },
  nav: {
    family: "secondary",
    weight: 400,
    size: [16, 18],
    lineHeight: 1.2,
    tracking: 0.04,
    transform: "uppercase",
    tag: "span",
    usage: "Navbar links — 17.83 / auto / 4% / UPPER (×42)",
  },
  button: {
    family: "secondary",
    weight: 400,
    size: [14, 15],
    lineHeight: 1.2,
    tracking: 0.02,
    transform: "uppercase",
    tag: "span",
    usage: "Buttons & links: Read more, Discuss the project — 15 / auto / 2% / UPPER (×41)",
  },
  overline: {
    family: "secondary",
    weight: 500,
    size: [13, 16],
    lineHeight: 1.2,
    tracking: 0.24,
    transform: "uppercase",
    tag: "span",
    usage: "Section eyebrows: ABOUT US, OUR PROCESS — 16 / auto / 24% / UPPER (×19)",
  },
  tag: {
    family: "secondary",
    weight: 700,
    size: [12, 15],
    lineHeight: 1.5,
    tracking: 0.06,
    transform: "uppercase",
    tag: "span",
    usage: "Client tags: FOXCONN — 15 / 150% / 6% / UPPER (×48)",
  },
  caption: {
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
