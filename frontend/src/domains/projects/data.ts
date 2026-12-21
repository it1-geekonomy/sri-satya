/** Static content for the Our Projects listing page (Figma "Final UI" → Our Projects). */

export const PROJECTS_BANNER = {
  title: "Our Projects",
  image: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664516392-9y6cq-rectangle-1-7-.webp",
  /** Below 640px. */
  mobileImage: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664566343-n8393-rectangle-1-8-.webp",
} as const;

export const PROJECTS_SECTION = {
  eyebrow: "work",
} as const;

/** How many project cards load at first, and per "Load more" / auto-load (2 per row → 4 full rows). */
export const PROJECTS_PAGE_SIZE = 8;

// Project cards come from the CMS (admin → Projects) — see ./api.ts
