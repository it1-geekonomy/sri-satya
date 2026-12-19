/** Static content for the Our Projects listing page (Figma "Final UI" → Our Projects). */

export const PROJECTS_BANNER = {
  title: "Our Projects",
  image: "/images/banners/our-projects.png",
  mobileImage: "/images/banners/our-projects-mobile.png",
} as const;

export const PROJECTS_SECTION = {
  eyebrow: "work",
} as const;

/** How many project cards load at first, and per "Load more" / auto-load (2 per row → 4 full rows). */
export const PROJECTS_PAGE_SIZE = 8;

// Project cards come from the CMS (admin → Projects) — see ./api.ts
