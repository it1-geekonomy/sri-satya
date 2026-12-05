import type { Blog } from "@/shared/constants/blogtypes";
import { BLOGS } from "@/domains/blogs/data";
import type { BlogSummary } from "@/domains/blogs/types";
import qualityIndustrialConstruction from "@/data/blogs/building-with-confidence";
import testone from "@/data/blogs/test-one";

const blogData = {
  "building-with-confidence": qualityIndustrialConstruction,
  "test-one": testone,
} satisfies Record<string, Omit<Blog, "slug">>;

export const blogs: Blog[] = Object.entries(blogData).map(([slug, blog]) => ({
  ...blog,
  slug,
}));

export function getBlogBySlug(slug: string): Blog | undefined {
  return blogs.find((blog) => blog.slug === slug);
}

export function getRelatedBlogs(blog: Blog): BlogSummary[] {
  const slugs = blog.relatedSlugs ?? [];
  const summariesBySlug = new Map(BLOGS.map((summary) => [summary.slug, summary]));

  return [...new Set(slugs)]
    .filter((slug) => slug !== blog.slug)
    .map((slug) => summariesBySlug.get(slug))
    .filter((summary): summary is BlogSummary => summary !== undefined);
}
