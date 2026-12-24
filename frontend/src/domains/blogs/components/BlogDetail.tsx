"use client";

import { useCallback, useEffect, useState } from "react";
import { notFound } from "next/navigation";
import BlogInfo from "@/app/(client)/blogs/[slug]/BlogInfo";
import RelatedBlogsHeading from "@/app/(client)/blogs/[slug]/RelatedBlogsHeading";
import { useDetail } from "@/lib/useDetail";
import { DetailStatus } from "@/shared/components/detail-status/DetailStatus";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { getBlogDetail } from "../api";
import { BLOG_RELATED_LIMITS } from "../data";

/** How many related blogs to load = cards Explore Insights shows in one row on this screen (picked once when the page opens). */
function relatedLimitForScreen() {
  if (typeof window === "undefined") return BLOG_RELATED_LIMITS.desktop;
  if (window.matchMedia("(min-width: 1280px)").matches) return BLOG_RELATED_LIMITS.desktop;
  if (window.matchMedia("(min-width: 640px)").matches) return BLOG_RELATED_LIMITS.tablet;
  return BLOG_RELATED_LIMITS.mobile;
}

/**
 * Blog detail page content from the CMS (admin → Blogs): banner, article, related blogs.
 * Loads in the browser from /api/blogs/public/:slug. A slug with no published blog → the Not found page.
 */
export function BlogDetail({ slug }: { slug: string }) {
  const [relatedLimit] = useState(relatedLimitForScreen);
  const load = useCallback((blogSlug: string) => getBlogDetail(blogSlug, relatedLimit), [relatedLimit]);
  const { state, retry } = useDetail(slug, load);


  // SEO in the browser: CMS Meta Title / Meta Description, only when filled (otherwise the site default stays).
  const meta = state.status === "ready" ? state.data.meta : null;
  useEffect(() => {
    if (!meta) return;
    if (meta.title) document.title = meta.title;
    if (meta.description) {
      let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!tag) {
        tag = document.createElement("meta");
        tag.name = "description";
        document.head.appendChild(tag);
      }
      tag.content = meta.description;
    }
  }, [meta]);

  if (state.status === "not-found") notFound();
  if (state.status !== "ready") return <DetailStatus status={state.status} onRetry={retry} />;

  const { blog, related } = state.data;
  return (
    <>
      <PageBanner
        image={blog.heroImage}
        alt={blog.heroImageAlt}
        focus="top"
        className="aspect-[9/4] sm:aspect-auto sm:h-80 lg:h-110 2xl:h-138"
      />
      <BlogInfo blog={blog} />
      <RelatedBlogsHeading blogs={related} />
    </>
  );
}
