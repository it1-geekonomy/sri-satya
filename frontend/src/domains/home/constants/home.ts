export const HOME_BANNER_AUTOPLAY_MS = 3000;

/** Natural size of the banner PNGs (Figma 1920×880). Reserves space and sets the aspect ratio. */
export const HOME_BANNER_IMAGE_SIZE = { width: 1920, height: 880 } as const;

export const HOME_BANNER_SLIDES = [
  { src: "/homebanner/home1.png" },
  { src: "/homebanner/home2.png" },
  { src: "/homebanner/home3.png" },
  { src: "/homebanner/home4.png" },
] as const;

export const HOME_BANNER_CONTENT = {
  label: "Construction | Infrastructure | A Better Tomorrow",
  headingLines: ["Building the", "Foundations of"],
  headingHighlight: "Tomorrow.",
  description: "Where visions turn into concrete possibilities.",
  button: { label: "Explore Our Projects", href: "/our-projects" },
} as const;

export const HOME_BANNER_CARD = {
  portrait: "/homebanner/archiportrait.png",
  heading: ["People", "Process", "Performance"],
  description: "Building With Expertise. Delivering With Trust.",
  href: "/about-us",
} as const;

/** Glass card background: white → #999999 transparent, left to right. */
export const HOME_BANNER_GLASS_BG = "linear-gradient(to right, rgba(255,255,255,0.32), #99999900)";

/** Same horizontal page padding as the footer and CTA sections. */
export const HOME_BANNER_PAD_X = "px-[clamp(20px,8.036vw_-_34.3px,120px)]";