import { getPublic } from "@/lib/api";
import type { BlogApiItem, BlogSummary } from "./types";

/**
 * Published blogs from the CMS (admin → Blogs), newest first (the backend sorts by blog date).
 * The endpoint is paginated (default 20), so we ask for its maximum of 100; "Load more" then shows them 9 at a time.
 * Card photo = the blog's banner image (the CMS has no separate card image), falling back to the content image.
 * Blogs with no image at all are left out, because the card needs one.
 * Empty list if the API is down.
 */
export async function getBlogs(): Promise<BlogSummary[]> {
  const blogs = await getPublic<BlogApiItem[]>("/blogs/public?limit=100");
  return (blogs ?? []).flatMap((blog) => {
    const image = blog.bannerImageUrl ?? blog.contentImageUrl;
    if (!image) return [];
    return [
      {
        slug: blog.slug,
        title: blog.title,
        category: blog.category,
        blogDate: blog.blogDate,
        shortDescription: blog.shortDescription ?? "",
        cardImageUrl: image,
      },
    ];
  });
}
