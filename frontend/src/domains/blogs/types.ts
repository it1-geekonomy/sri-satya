/**
 * Blog as shown on the Blogs listing.
 * Field names match the backend `Blog` model (GET /api/blogs/public),
 * so switching from static data to the API later needs no component changes.
 */
export type BlogSummary = {
  slug: string;
  title: string;
  category: string;
  /** ISO date, e.g. "2026-07-16" (backend `blogDate`). */
  blogDate: string;
  shortDescription: string;
  cardImageUrl: string;
};

/** Backend `Blog` item from GET /api/blogs/public (only the fields we use). */
export type BlogApiItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  blogDate: string;
  shortDescription: string | null;
  /** CMS "Card Image" — the photo on the blog card (listing + Explore Insights). */
  cardImageUrl: string | null;
  /** CMS "Banner Image" — the wide photo at the top of the blog details page. */
  bannerImageUrl: string | null;
  contentImageUrl: string | null;
};

/** Backend blog from GET /api/blogs/public/:slug: the full article plus related blogs (same category). */
export type BlogDetailApiItem = BlogApiItem & {
  /** CMS SEO fields (admin → Blogs). Empty → the page uses the blog title / short description. */
  metaTitle?: string | null;
  metaDescription?: string | null;
  contentBeforeImage: string | null;
  contentAfterImage: string | null;
  related?: { data: BlogApiItem[] };
};
