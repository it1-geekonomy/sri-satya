/** Static content for the Our Projects listing page (Figma "Final UI" → Our Projects). */

export const PROJECTS_BANNER = {
  title: "Our Projects",
  image: "/images/banners/our-projects.png",
  mobileImage: "/images/banners/our-projects-mobile.png",
} as const;

export const PROJECTS_SECTION = {
  eyebrow: "work",
} as const;

// Project cards come from the CMS (admin → Projects) — see ./api.ts
