import { getPublicItem, getPublicPage, type PageMeta } from "@/lib/api";
import type { Blog } from "@/shared/constants/blogtypes";
import { BLOGS_BANNER } from "./data";
import type { BlogApiItem, BlogDetailApiItem, BlogSummary } from "./types";

/** Backend blog → card. Prefer the CMS card image, then banner, then content image. */
function toBlogSummary(blog: BlogApiItem): BlogSummary | null {
  const image = blog.cardImageUrl ?? blog.bannerImageUrl ?? blog.contentImageUrl;
  if (!image) return null; // the card needs a photo
  return {
    slug: blog.slug,
    title: blog.title,
    category: blog.category,
    blogDate: blog.blogDate,
    shortDescription: blog.shortDescription ?? "",
    cardImageUrl: image,
  };
}

/**
 * One page of published blogs from the CMS (admin → Blogs), newest first (the backend sorts by blog date).
 * Each "Load more" / auto-load asks for the next page: /api/blogs/public?page=N&limit=9.
 * null if the API is down.
 */
export async function getBlogsPage(
  page: number,
  limit: number,
): Promise<{ items: BlogSummary[]; meta: PageMeta } | null> {
  const result = await getPublicPage<BlogApiItem>(`/blogs/public?page=${page}&limit=${limit}`);
  if (!result) return null;
  return {
    items: result.data.map(toBlogSummary).filter((blog): blog is BlogSummary => blog !== null),
    meta: result.meta,
  };
}

/** How many cards "Explore Insights" shows (Figma: 3). */
const RELATED_COUNT = 3;

/**
 * Explore Insights cards: the backend's same-category blogs first; if fewer than 3,
 * fill up with the latest published blogs (Figma mixes categories). Never the current blog, never twice.
 */
async function getRelatedBlogs(current: BlogDetailApiItem): Promise<BlogSummary[]> {
  const sameCategory = (current.related?.data ?? []).map(toBlogSummary);
  const cards = sameCategory.filter((blog): blog is BlogSummary => blog !== null);
  if (cards.length >= RELATED_COUNT) return cards.slice(0, RELATED_COUNT);

  // Only when needed: one extra call for the newest blogs (a few spare, in case some have no image or are already shown).
  const latest = await getPublicPage<BlogApiItem>(`/blogs/public?page=1&limit=${RELATED_COUNT + 5}`);
  const used = new Set([current.slug, ...cards.map((blog) => blog.slug)]);
  for (const item of latest?.data ?? []) {
    if (cards.length >= RELATED_COUNT) break;
    const card = toBlogSummary(item);
    if (card && !used.has(card.slug)) {
      cards.push(card);
      used.add(card.slug);
    }
  }
  return cards;
}

/**
 * One published blog by slug + up to 3 Explore Insights blogs: /api/blogs/public/:slug.
 * "not-found" if there is no published blog with that slug, null if the API is down. Browser only.
 */
export async function getBlogDetail(
  slug: string,
): Promise<{ blog: Blog; related: BlogSummary[] } | "not-found" | null> {
  const result = await getPublicItem<BlogDetailApiItem>(`/blogs/public/${encodeURIComponent(slug)}`);
  if (!result || result === "not-found") return result;

  // Article = text before the image, the content image, then text after it (same order as the CMS form).
  const content: Blog["content"] = [
    ...(result.contentBeforeImage?.trim()
      ? [{ type: "html" as const, html: result.contentBeforeImage }]
      : []),
    ...(result.contentImageUrl ? [{ type: "image" as const, src: result.contentImageUrl, alt: result.title }] : []),
    ...(result.contentAfterImage?.trim()
      ? [{ type: "html" as const, html: result.contentAfterImage }]
      : []),
  ];

  return {
    blog: {
      slug: result.slug,
      title: result.title,
      subtitle: "", // Short Description is for the blog card only; the details page starts with Content Before Image
      // Figma: the detail banner is the same photo as the blog card (CMS "Banner Image"). Upload it large (≈1920px wide).
      heroImage: result.bannerImageUrl ?? BLOGS_BANNER.image,
      heroImageAlt: "",
      content,
    },
    related: await getRelatedBlogs(result),
  };
}
