// Home banner part of: src/domains/home/constants/home.ts

export const HOME_BANNER_AUTOPLAY_MS = 3000;

/** Natural size of the banner images (Figma 1920×880). Reserves space and sets the aspect ratio. */
export const HOME_BANNER_IMAGE_SIZE = { width: 1920, height: 880 } as const;

/** Static slides (images in /public/homebanner). Used by the static HomeBanner. */
export const HOME_BANNER_CONTENT = {
  label: "Construction | Infrastructure | A Better Tomorrow",
  headingLines: ["Building the", "Foundations of"],
  headingHighlight: "Tomorrow.",
  description: "Where visions turn into concrete possibilities.",
  button: { label: "Explore Our Projects", href: "/our-projects" },
} as const;

export const HOME_BANNER_CARD = {
  portrait: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797941917387-bv5gl-image-5.webp",
  heading: ["People", "Process", "Performance"],
  description: "Building With Expertise. Delivering With Trust.",
  href: "/about-us",
} as const;

/** Glass card background: white → #999999 transparent, left to right. */
export const HOME_BANNER_GLASS_BG = "linear-gradient(to right, rgba(255,255,255,0.32), #99999900)";

/** Same horizontal page padding as the footer and CTA sections. */
export const HOME_BANNER_PAD_X = "px-[clamp(20px,8.036vw_-_34.3px,120px)]";