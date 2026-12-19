import { getPublicPage, type PageMeta } from "@/lib/api";
import type { BlogApiItem, BlogSummary } from "./types";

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
