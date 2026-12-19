/**
 * Static content for the About Us page (Figma "Final UI" → About us).
 * Text is written as it is typed in Figma; the Figma "Case" setting
 * (Title / Uppercase / Lowercase) is applied with a class in each component.
 */

const img = (file: string) => `/images/about us/${file}`;

export const ABOUT_BANNER = {
  title: "ABOUT US",
  image: "/images/banners/about-us.png",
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
    left: { src: img("Rectangle 25.png"), width: 222, height: 472 },
    center: { src: img("Rectangle 17.png"), width: 270, height: 572 },
    right: { src: img("Rectangle 26.png"), width: 222, height: 472 },
    alt: "Engineer in a hard hat reviewing building plans at a construction site",
  },
} as const;

export const PURPOSE_VALUES = {
  eyebrow: "OUR PURPOSE & VALUES",
  items: [
    {
      title: "OUR VISION",
      text: "To become a trusted leader in the construction industry by creating exceptional, sustainable, and enduring structures that shape communities, inspire progress, and contribute to a better tomorrow.",
      image: { src: img("Rectangle 25 (1).png"), alt: "Tower crane over a building under construction at sunset" },
    },
    {
      title: "OUR MISSION",
      text: "To deliver high-quality construction projects through engineering excellence, innovative practices, and disciplined execution while maintaining the highest standards of craftsmanship, safety, and client satisfaction.",
      image: { src: img("Rectangle 26 (1).png"), alt: "Two site engineers in safety vests reviewing a multi-storey building" },
    },
    {
      title: "OUR VALUES",
      text: "We believe in building lasting relationships through integrity, transparency, quality, and commitment. Every project reflects our dedication to excellence, responsible practices, and creating structures that stand the test of time.",
      image: { src: img("Rectangle 27 (1).png"), alt: "White safety helmet and rolled blueprints on a construction site" },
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
  text: "Adhering to globally recognised standards in quality, safety and environmental management across our projects.",
  // Certificate images come from the CMS (admin → Certifications) — see ./api.ts
} as const;
