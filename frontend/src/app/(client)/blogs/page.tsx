import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { BlogsSection } from "@/domains/blogs/components/BlogsSection";
import { BLOGS_BANNER } from "@/domains/blogs/data";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.blogs.path,
  STATIC_PAGE_SEO.blogs.title,
  STATIC_PAGE_SEO.blogs.description,
);

export default function BlogsPage() {
  return (
    <>
      <PageBanner image={BLOGS_BANNER.image} mobileImage={BLOGS_BANNER.mobileImage} title={BLOGS_BANNER.title} />
      {/* Blogs load in the browser (first page too): screen-based page size, visible in Network → Fetch/XHR. */}
      <BlogsSection />
      <CTAsection />
    </>
  );
}
