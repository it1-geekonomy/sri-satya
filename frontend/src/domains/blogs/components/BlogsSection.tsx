"use client";

import { getBlogs } from "../api";
import { useApiData } from "@/lib/useApiData";
import { BLOGS_PAGE_SIZE } from "../data";
import { BlogsGrid } from "./BlogsGrid";

/**
 * Blogs listing section: loads the published blogs from the CMS and shows them in the grid ("Load more" 9 at a time).
 * Loaded in the browser. Hidden while loading and when no blog is published.
 */
export function BlogsSection() {
  const blogs = useApiData(getBlogs);
  if (!blogs?.length) return null;

  return <BlogsGrid blogs={blogs} pageSize={BLOGS_PAGE_SIZE} />;
}
