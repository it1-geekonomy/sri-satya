"use client";

import { usePagedList } from "@/lib/usePagedList";
import { getBlogsPage } from "../api";
import { BLOGS_PAGE_SIZE } from "../data";
import type { BlogSummary } from "../types";
import { BlogsGrid } from "./BlogsGrid";

const loadBlogs = (page: number) => getBlogsPage(page, BLOGS_PAGE_SIZE);
const blogKey = (blog: BlogSummary) => blog.slug;

/**
 * Blogs listing: loads the CMS blogs 9 at a time (each page = one API call).
 * First 9 + "Load more" → after one click, the next pages load by themselves while scrolling.
 * Hidden while the first page loads, when no blog is published, or if the first load fails.
 */
export function BlogsSection() {
  const list = usePagedList(loadBlogs, blogKey);
  if (list.items.length === 0) return null;

  return (
    <BlogsGrid
      blogs={list.items}
      hasMore={list.hasMore}
      loading={list.loading}
      failed={list.failed}
      autoLoad={list.autoLoad}
      onLoadMore={list.loadMore}
      onRetry={list.retry}
    />
  );
}
