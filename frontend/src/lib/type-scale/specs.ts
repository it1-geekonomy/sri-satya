import type { FontRole } from "@/lib/fonts";

/**
 * Typography specs — copy values straight from Figma (px).
 *
 *   size        [mobile, desktop] font size in px
 *   lineHeight  [mobile, desktop] line height in px  — or a unitless ratio (e.g. 1.5)
 *   tracking    letter-spacing in em (Figma % ÷ 100, e.g. -2% → -0.02)
 *
 * NOTE: placeholder scale until the designer's final type specs land.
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
  /** Short note shown on the /fonts showcase. */
  usage: string;
};

export const TYPOGRAPHY_SPECS = {
  display: {
    family: "primary",
    weight: 700,
    size: [44, 88],
    lineHeight: [48, 92],
    tracking: -0.03,
    tag: "h1",
    usage: "Hero headlines",
  },
  h1: {
    family: "primary",
    weight: 700,
    size: [36, 64],
    lineHeight: [42, 72],
    tracking: -0.02,
    tag: "h1",
    usage: "Page title",
  },
  h2: {
    family: "primary",
    weight: 700,
    size: [30, 48],
    lineHeight: [36, 56],
    tracking: -0.02,
    tag: "h2",
    usage: "Section title",
  },
  h3: {
    family: "primary",
    weight: 500,
    size: [24, 36],
    lineHeight: [30, 44],
    tracking: -0.01,
    tag: "h3",
    usage: "Sub-section title",
  },
  h4: {
    family: "primary",
    weight: 500,
    size: [20, 28],
    lineHeight: [28, 36],
    tag: "h4",
    usage: "Card title",
  },
  h5: {
    family: "primary",
    weight: 500,
    size: [18, 22],
    lineHeight: [26, 30],
    tag: "h5",
    usage: "Small heading",
  },
  h6: {
    family: "primary",
    weight: 500,
    size: [16, 18],
    lineHeight: [24, 26],
    tag: "h6",
    usage: "Eyebrow heading",
  },
  "body-lg": {
    family: "secondary",
    weight: 400,
    size: [17, 20],
    lineHeight: 1.6,
    tag: "p",
    usage: "Lead paragraph",
  },
  body: {
    family: "secondary",
    weight: 400,
    size: [15, 16],
    lineHeight: 1.6,
    tag: "p",
    usage: "Default paragraph",
  },
  "body-sm": {
    family: "secondary",
    weight: 400,
    size: [13, 14],
    lineHeight: 1.55,
    tag: "p",
    usage: "Secondary text",
  },
  label: {
    family: "secondary",
    weight: 500,
    size: [14, 15],
    lineHeight: 1.4,
    tag: "span",
    usage: "Form labels, UI text",
  },
  button: {
    family: "secondary",
    weight: 500,
    size: [15, 16],
    lineHeight: 1.25,
    tracking: 0.01,
    tag: "span",
    usage: "Buttons, CTAs",
  },
  caption: {
    family: "secondary",
    weight: 400,
    size: [12, 13],
    lineHeight: 1.45,
    tag: "span",
    usage: "Captions, hints, meta",
  },
  overline: {
    family: "secondary",
    weight: 500,
    size: [11, 12],
    lineHeight: 1.4,
    tracking: 0.12,
    transform: "uppercase",
    tag: "span",
    usage: "Kicker above headings",
  },
} as const satisfies Record<string, TypographySpec>;

export type TypographyVariant = keyof typeof TYPOGRAPHY_SPECS;
