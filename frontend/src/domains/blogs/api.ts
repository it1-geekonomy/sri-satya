import { getPublicItem, getPublicPage, type PageMeta } from "@/lib/api";
import { htmlToContent } from "@/lib/htmlToContent";
import type { Blog } from "@/shared/constants/blogtypes";
import { BLOGS_BANNER } from "./data";
import type { BlogApiItem, BlogDetailApiItem, BlogSummary } from "./types";

/** Backend blog → card. Card photo = banner image (the CMS has no separate card image), else the content image. */
function toBlogSummary(blog: BlogApiItem): BlogSummary | null {
  const image = blog.bannerImageUrl ?? blog.contentImageUrl;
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
 * One published blog by slug + up to 3 related blogs: /api/blogs/public/:slug.
 * "not-found" if there is no published blog with that slug, null if the API is down. Browser only.
 */
export async function getBlogDetail(
  slug: string,
): Promise<{ blog: Blog; related: BlogSummary[] } | "not-found" | null> {
  const result = await getPublicItem<BlogDetailApiItem>(`/blogs/public/${encodeURIComponent(slug)}`);
  if (!result || result === "not-found") return result;

  // Article = text before the image, the content image, then text after it (same order as the CMS form).
  const content: Blog["content"] = [
    ...htmlToContent(result.contentBeforeImage),
    ...(result.contentImageUrl ? [{ type: "image" as const, src: result.contentImageUrl, alt: result.title }] : []),
    ...htmlToContent(result.contentAfterImage),
  ];

  return {
    blog: {
      slug: result.slug,
      title: result.title,
      subtitle: result.shortDescription ?? "",
      // Figma: the detail banner is the same photo as the blog card (CMS "Banner Image"). Upload it large (≈1920px wide).
      heroImage: result.bannerImageUrl ?? BLOGS_BANNER.image,
      heroImageAlt: "",
      content,
    },
    related: (result.related?.data ?? [])
      .map(toBlogSummary)
      .filter((blog): blog is BlogSummary => blog !== null),
  };
}
