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

/**
 * How many projects load at a time (first view, and each "Load more" click), by screen — full rows on every screen:
 * phone 1 per row → 4 · tablet/desktop 2 per row → 8 (4 rows). Chosen once when the page opens (grid breakpoint md = 768px).
 */
export const PROJECTS_PAGE_SIZES = { mobile: 4, desktop: 8 } as const;

/** After each "Load more" click, this many more pages load by scrolling. 0 = plain button, one page per click. */
export const PROJECTS_AUTO_PAGES_PER_CLICK = 0;

// Project cards come from the CMS (admin → Projects) — see ./api.ts
