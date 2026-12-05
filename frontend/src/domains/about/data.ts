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
  members: [
    { name: "David Elone", role: "Managing Director", image: "/images/leaders/david-elone.png" },
    { name: "Nisha", role: "Head of Finance", image: "/images/leaders/nisha.png" },
    { name: "Rohan Malhotra", role: "Project Director", image: "/images/leaders/rohan-malhotra.png" },
  ],
} as const;

/** width/height = Figma logo size (for next/image). className = logo height inside the 103px Figma row (e.g. 87/103 ≈ h-5/6). */
export const CLIENTS = {
  title: "Our Clients",
  logos: [
    { name: "Public Works Department, Karnataka", src: img("cat-1744866970 1.png"), width: 102, height: 102, className: "h-full" },
    { name: "NCC Limited", src: img("cdnlogo.com_ncc-limited-logo 1.png"), width: 232, height: 87, className: "h-5/6" },
    { name: "Department of Health & Family Welfare, Karnataka", src: img("news-3-1-health-department 1.png"), width: 143, height: 81, className: "h-4/5" },
    { name: "Shriram Properties", src: img("116473.Shriram 1.png"), width: 157, height: 85, className: "h-5/6" },
    { name: "Foxconn", src: img("foxconn-logo-vector 1.png"), width: 302, height: 70, className: "h-2/3" },
    { name: "Jampana", src: img("Jampana Logo 1.png"), width: 110, height: 103, className: "h-full" },
  ],
} as const;

export const CERTIFICATIONS = {
  eyebrow: "OUR CREDENTIALS",
  title: "CERTIFICATIONS",
  text: "Adhering to globally recognised standards in quality, safety and environmental management across our projects.",
  items: [
    {
      src: img("image 7.png"),
      width: 509,
      height: 294,
      alt: "ISO 9001:2015 Quality Management System — certified for a robust quality management system and consistent project delivery.",
    },
    {
      src: img("image 9.png"),
      width: 509,
      height: 294,
      alt: "ISO 45001:2018 Occupational Health & Safety Management System — certified for maintaining high standards of occupational health and safety at project sites.",
    },
  ],
} as const;
