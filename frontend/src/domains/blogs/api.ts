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

/**
 * Explore Insights cards: the backend's same-category blogs first; if fewer than `limit`,
 * fill up with the latest published blogs (Figma mixes categories). Never the current blog, never twice.
 * `limit` = cards Explore Insights shows in one row on this screen (3 / 2 / 1).
 */
async function getRelatedBlogs(current: BlogDetailApiItem, limit: number): Promise<BlogSummary[]> {
  const sameCategory = (current.related?.data ?? []).map(toBlogSummary);
  const cards = sameCategory.filter((blog): blog is BlogSummary => blog !== null);
  if (cards.length >= limit) return cards.slice(0, limit);

  // Only when needed: one extra call for the newest blogs — the screen's limit (3 / 2 / 1) + 1,
  // because this list can include the blog being read, which is removed (so a full row still shows).
  const latest = await getPublicPage<BlogApiItem>(`/blogs/public?page=1&limit=${limit + 1}`);
  const used = new Set([current.slug, ...cards.map((blog) => blog.slug)]);
  for (const item of latest?.data ?? []) {
    if (cards.length >= limit) break;
    const card = toBlogSummary(item);
    if (card && !used.has(card.slug)) {
      cards.push(card);
      used.add(card.slug);
    }
  }
  return cards;
}

/**
 * One published blog by slug + up to `relatedLimit` Explore Insights blogs: /api/blogs/public/:slug?limit=N.
 * "not-found" if there is no published blog with that slug, null if the API is down. Browser only.
 */
export async function getBlogDetail(
  slug: string,
  relatedLimit: number,
): Promise<{ blog: Blog; related: BlogSummary[] } | "not-found" | null> {
  const result = await getPublicItem<BlogDetailApiItem>(
    `/blogs/public/${encodeURIComponent(slug)}?limit=${relatedLimit}`,
  );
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
    related: await getRelatedBlogs(result, relatedLimit),
  };
}

/**
 * SEO for a blog details page (runs on the server, in generateMetadata): ONLY the CMS Meta Title / Meta Description.
 * Each is empty ("") when not filled in the CMS — no fallback to other fields. null if the blog is not found or the API is down.
 */
export async function getBlogMeta(slug: string): Promise<{ title: string; description: string } | null> {
  const blog = await getPublicItem<BlogDetailApiItem>(`/blogs/public/${encodeURIComponent(slug)}?limit=1`);
  if (!blog || blog === "not-found") return null;
  return {
    title: blog.metaTitle?.trim() ?? "",
    description: blog.metaDescription?.trim() ?? "",
  };
}
