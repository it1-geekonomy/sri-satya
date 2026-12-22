/** Same horizontal page padding as the footer and CTA sections. */
export const HOME_ABOUT_PAD_X = "px-[clamp(20px,8.036vw_-_34.3px,120px)]";

export type HomeAboutStat = {
  value: number;
  /** Minimum digits shown, e.g. 2 → "05". */
  minDigits: number;
  suffix: string;
  label: string;
};

export const HOME_ABOUT_COUNT_DURATION_MS = 2000;

export const HOME_ABOUT_CONTENT = {
  label: "About Us",
  heading: "Our Vision Is To Build Lasting Structures Through Quality Construction, Engineering Excellence And Sustainable Development.",
  description:
    "With Decades Of Experience In The Construction Industry, Sri Satya Constructions Is Committed To Delivering Projects Through Technical Expertise, Disciplined Execution And A Strong Focus On Quality And Safety.",
  button: { label: "About Us", href: "/about-us" },
  reviews: "14k+ Reviews",
  summary:
    "Established In The Construction Industry, Sri Satya Constructions Delivers Construction And Infrastructure Projects With A Focus On Quality, Safety And Engineering Excellence. Building Lasting Relationships Through Reliable Execution And Trusted Expertise.",
} as const;

export const HOME_ABOUT_IMAGES = {
  primary: { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797662794634-7hvot-rectangle-16-1-.webp", alt: "Engineer reviewing construction blueprints on a desk" },
  secondary: { src:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663001838-fvw1u-rectangle-17.webp", alt: "Modern building interior with a double-height lobby" },
} as const;

export const HOME_ABOUT_VIEWERS = [
  { src:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663082661-f4j69-ellipse-2.webp"},
  { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663121917-za7io-ellipse-3.webp"},
  { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663154007-hog5p-ellipse-4.webp"},
  { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663188199-zzfxo-ellipse-5.webp"},
] as const;

export const HOME_ABOUT_STATS: readonly HomeAboutStat[] = [
  { value: 5, minDigits: 2, suffix: "+", label: "Years Of Experience" },
  { value: 100, minDigits: 1, suffix: "+", label: "Trusted Clients" },
  { value: 4, minDigits: 2, suffix: "+", label: "Key Industry Sectors" },
  { value: 100, minDigits: 1, suffix: "%", label: "Commitment To Quality" },
];

/** Uneven vertical lines above the bottom edge — same pattern as the footer, only the colour differs. */
export const HOME_ABOUT_RULER = {
  height: 72,
  tile: 160,
  step: 10,
  lineWidth: 2,
  heights: [72, 22, 34, 22, 46, 22, 34, 22, 60, 22, 34, 22, 46, 22, 34, 22],
} as const;

/** White at 18%. */
export const HOME_ABOUT_RULER_COLOR = { fill: "#FFFFFF", opacity: 0.18 } as const;