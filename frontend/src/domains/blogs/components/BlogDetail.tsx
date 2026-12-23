"use client";

import { useEffect } from "react";
import { notFound } from "next/navigation";
import BlogInfo from "@/app/(client)/blogs/[slug]/BlogInfo";
import RelatedBlogsHeading from "@/app/(client)/blogs/[slug]/RelatedBlogsHeading";
import { useDetail } from "@/lib/useDetail";
import { DetailStatus } from "@/shared/components/detail-status/DetailStatus";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { getBlogDetail } from "../api";

/**
 * Blog detail page content from the CMS (admin → Blogs): banner, article, related blogs.
 * Loads in the browser from /api/blogs/public/:slug. A slug with no published blog → the Not found page.
 */
export function BlogDetail({ slug }: { slug: string }) {
  const { state, retry } = useDetail(slug, getBlogDetail);

  // Browser tab title = blog title.
  const title = state.status === "ready" ? state.data.blog.title : null;
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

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
