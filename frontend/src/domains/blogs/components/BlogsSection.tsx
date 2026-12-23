"use client";

import { useCallback, useState } from "react";
import type { PageMeta } from "@/lib/api";
import { usePagedList } from "@/lib/usePagedList";
import { getBlogsPage } from "../api";
import { BLOGS_AUTO_PAGES_PER_CLICK, BLOGS_PAGE_SIZES } from "../data";
import type { BlogSummary } from "../types";
import { BlogsGrid } from "./BlogsGrid";

/** Page size for this screen (browser only; the server render shows skeletons, so the value is not visible there). */
function pageSizeForScreen() {
  if (typeof window === "undefined") return BLOGS_PAGE_SIZES.desktop;
  if (window.matchMedia("(min-width: 1280px)").matches) return BLOGS_PAGE_SIZES.desktop;
  if (window.matchMedia("(min-width: 640px)").matches) return BLOGS_PAGE_SIZES.tablet;
  return BLOGS_PAGE_SIZES.mobile;
}
const blogKey = (blog: BlogSummary) => blog.slug;

interface BlogsSectionProps {
  initialData?: { items: BlogSummary[]; meta: PageMeta } | null;
}

/**
 * Blogs listing: loads the CMS blogs 4 / 6 / 9 at a time (phone / tablet / desktop; each page = one API call).
 * First page + "Load more" → every click loads one more page (no loading by scroll), so the CTA and footer are always reachable.
 * Skeleton cards while loading; hidden when no blog is published or if the first load fails.
 */
export function BlogsSection({ initialData = null }: BlogsSectionProps) {
  // Picked once when the page opens, so all pages use the same size (page numbers stay correct).
  const [pageSize] = useState(pageSizeForScreen);
  const loadBlogs = useCallback((page: number) => getBlogsPage(page, pageSize), [pageSize]);
  const list = usePagedList(loadBlogs, blogKey, {
    autoPagesPerClick: BLOGS_AUTO_PAGES_PER_CLICK,
    initialData,
  });
  // Nothing published, or the first load failed → no section. While the first page loads → skeleton cards.
  if (list.items.length === 0 && !list.loading) return null;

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
