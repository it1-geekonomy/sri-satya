import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { getBlogsPage } from "@/domains/blogs/api";
import { BlogsSection } from "@/domains/blogs/components/BlogsSection";
import { BLOGS_BANNER, BLOGS_PAGE_SIZES } from "@/domains/blogs/data";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.blogs.path,
  STATIC_PAGE_SEO.blogs.title,
  STATIC_PAGE_SEO.blogs.description,
);

async function getInitialBlogs() {
  "use cache";
  cacheLife("minutes");
  return getBlogsPage(1, BLOGS_PAGE_SIZES.desktop);
}

async function BlogsListSection() {
  const initialData = await getInitialBlogs();
  return <BlogsSection initialData={initialData} />;
}

export default function BlogsPage() {
  return (
    <>
      <PageBanner image={BLOGS_BANNER.image} mobileImage={BLOGS_BANNER.mobileImage} title={BLOGS_BANNER.title} />
      <Suspense fallback={<BlogsSection />}>
        <BlogsListSection />
      </Suspense>
      <CTAsection />
    </>
  );
}
