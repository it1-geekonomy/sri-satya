import type { BlogSummary } from "./types";

/**
 * Static content for the Blogs listing page (Figma "Final UI" → Blogs).
 * The listing's cards now come from the CMS (admin → Blogs) — see ./api.ts.
 * Card photos live in /public/images/blogs/<slug>/card.png (inner-page images go in the same folder).
 */
const card = (slug: string) => `/images/blogs/${slug}/card.png`;

export const BLOGS_BANNER = {
  title: "Blogs",
  image: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664624230-8mdog-rectangle-1-9-.webp",
  /** Below 640px. */
  mobileImage: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664692255-6o8am-rectangle-1-10-.webp",
} as const;

/**
 * How many blogs load at a time (first view, and each next page), by screen — full rows on every screen:
 * phone 1 per row → 4 · tablet 2 per row → 6 (3 rows) · desktop 3 per row → 12 (4 rows).
 * Chosen once when the page opens (same breakpoints as the blogs grid: sm = 640px, xl = 1280px).
 */
export const BLOGS_PAGE_SIZES = { mobile: 4, tablet: 6, desktop: 12 } as const;

/**
 * After each "Load more" click, this many more pages load by scrolling; then the button comes back
 * (so the user can always reach the CTA and footer). 0 = plain button, one page per click.
 */
export const BLOGS_AUTO_PAGES_PER_CLICK = 0;

/**
 * Explore Insights (blog details): how many related blogs to load = how many cards Vikas's carousel shows in one row
 * (phone 1 · tablet 2 · desktop 3; breakpoints sm = 640px, xl = 1280px). One API call, nothing loaded beyond that.
 */
export const BLOG_RELATED_LIMITS = { mobile: 1, tablet: 2, desktop: 3 } as const;

const CONFIDENCE: BlogSummary = {
  slug: "building-with-confidence",
  title: "Building with Confidence: The Importance of Quality Construction",
  category: "Industrial Construction",
  blogDate: "2026-11-01",
  shortDescription:
    "Strong project coordination, attention to quality, and disciplined execution are essential to delivering successful industrial construction projects",
  cardImageUrl: card("building-with-confidence"),
};

const BLUEPRINT: BlogSummary = {
  slug: "from-blueprint-to-reality",
  title: "From Blueprint to Reality: Understanding the Construction Process",
  category: "Infrastructure Development",
  blogDate: "2026-09-15",
  shortDescription:
    "Explore the key stages of construction, from initial planning and structural design to execution and project completion.",
  cardImageUrl: card("from-blueprint-to-reality"),
};

const DREAMS: BlogSummary = {
  slug: "building-dreams",
  title: "Building Dreams: Creating Homes That Last a Lifetime",
  category: "Residential Construction",
  blogDate: "2026-07-16",
  shortDescription:
    "A home is more than just a structure; it is a place where comfort, memories, and lifestyles come together. Residential construction is about transforming ideas into thoughtfully designed living spaces that balance functionality, aesthetics, and durability.",
  cardImageUrl: card("building-dreams"),
};

const INDUSTRY: BlogSummary = {
  slug: "building-the-future-of-industry",
  title: "Building the Future of Industry: The Importance of Quality Industrial Construction",
  category: "Industrial Construction",
  blogDate: "2026-07-16",
  shortDescription:
    "Industrial construction is more than building factories and warehouses. It is about creating strong, efficient, and future-ready spaces that support business growth and operational excellence.",
  cardImageUrl: card("building-the-future-of-industry"),
};

const TOMORROW: BlogSummary = {
  slug: "building-tomorrow",
  title: "Building Tomorrow: The Role of Infrastructure in Sustainable Growth",
  category: "Infrastructure Development",
  blogDate: "2026-07-16",
  shortDescription:
    "Infrastructure development is the foundation of progress. From roads and bridges to commercial spaces and essential facilities, well-planned infrastructure connects communities, supports industries, and creates opportunities for future generations.",
  cardImageUrl: card("building-tomorrow"),
};

/**
 * NOT used by the listing anymore (it reads the CMS). Kept only because the blog detail page's
 * "related blogs" (shared/constants/blogslug.ts) still reads it — remove once that page uses the API too.
 *
 * Same order as Figma. Figma repeats some posts, so repeats get a "-2" / "-3" slug (each card needs a unique key). */
export const BLOGS: BlogSummary[] = [
  CONFIDENCE,
  BLUEPRINT,
  DREAMS,
  { ...DREAMS, slug: "building-dreams-2" },
  INDUSTRY,
  TOMORROW,
  { ...TOMORROW, slug: "building-tomorrow-2" },
  { ...DREAMS, slug: "building-dreams-3" },
  { ...INDUSTRY, slug: "building-the-future-of-industry-2" },
];
