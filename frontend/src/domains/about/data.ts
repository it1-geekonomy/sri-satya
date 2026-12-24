/**
 * Static content for the About Us page (Figma "Final UI" → About us).
 * Text is written as it is typed in Figma; the Figma "Case" setting
 * (Title / Uppercase / Lowercase) is applied with a class in each component.
 * Images are served from the Cloudflare R2 CDN (uploaded via /api/website-images).
 */

export const ABOUT_BANNER = {
  title: "ABOUT US",
  image: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664227469-ppkgz-rectangle-1-5-.webp",
  /** Below 640px. */
  mobileImage: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664330138-5gbvr-rectangle-1-6-.webp",
} as const;

export const WHO_WE_ARE = {
  eyebrow: "WHO WE ARE",
  title: "Building With Purpose. Delivering With Excellence.",
  paragraphs: [
    "At Sri Satya Constructions, we turn ambitious visions into enduring structures through quality construction, innovative engineering, and thoughtful execution.",
    "With a commitment to superior craftsmanship, technical expertise, and disciplined project management, we create spaces that stand the test of time while maintaining the highest standards of quality and safety.",
  ],
  /** One photo split into three panels: left, centre (taller), right. */
  collage: {
    left: { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1798028227852-piz9w-rectangle-25-4-.webp", width: 222, height: 472 },
    center: { src:   "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1798087569825-udmxi-rectangle-17-3-1-.webp", width: 270, height: 572 },
    right: { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1798028259944-ip3wm-rectangle-26.webp", width: 222, height: 472 },
    alt: "Engineer in a hard hat reviewing building plans at a construction site",
  },
} as const;

export const PURPOSE_VALUES = {
  eyebrow: "OUR PURPOSE & VALUES",
  items: [
    {
      title: "OUR VISION",
      text: "To become a trusted leader in the construction industry by creating exceptional, sustainable, and enduring structures that shape communities, inspire progress, and contribute to a better tomorrow.",
      image: { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663709560-0qnpc-rectangle-25-17-.webp", alt: "Tower crane over a building under construction at sunset" },
    },
    {
      title: "OUR MISSION",
      text: "To deliver high-quality construction projects through engineering excellence, innovative practices, and disciplined execution while maintaining the highest standards of craftsmanship, safety, and client satisfaction.",
      image: { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663855559-i8e9k-rectangle-26-3-.webp", alt: "Two site engineers in safety vests reviewing a multi-storey building" },
    },
    {
      title: "OUR VALUES",
      text: "We believe in building lasting relationships through integrity, transparency, quality, and commitment. Every project reflects our dedication to excellence, responsible practices, and creating structures that stand the test of time.",
      image: { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663917026-dpamu-rectangle-27-2-.webp", alt: "White safety helmet and rolled blueprints on a construction site" },
    },
  ],
} as const;

export const LEADERSHIP = {
  eyebrow: "Our Leadership Team",
  title: "MEET OUR LEADERSHIP TEAM",
  // Members come from the CMS (admin → Teams) — see ../api.ts
} as const;

export const CLIENTS = {
  title: "Our Clients",
  // Logos come from the CMS (admin → Clients) — see ./api.ts
} as const;

export const CERTIFICATIONS = {
  eyebrow: "OUR CREDENTIALS",
  title: "CERTIFICATIONS",
  text: "Adhering to globally recognized standards in quality, safety and environmental management across our projects.",
  // Certificate images come from the CMS (admin → Certifications) — see ./api.ts
} as const;
