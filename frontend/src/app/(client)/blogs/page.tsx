import type { Metadata } from "next";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { BlogsGrid } from "@/domains/blogs/components/BlogsGrid";
import { BLOGS, BLOGS_BANNER, BLOGS_PAGE_SIZE } from "@/domains/blogs/data";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Insights from Sri Satya Constructions on industrial, infrastructure and residential construction.",
};

export default function BlogsPage() {
  return (
    <>
      <PageBanner image={BLOGS_BANNER.image} title={BLOGS_BANNER.title} />
      <BlogsGrid blogs={BLOGS} pageSize={BLOGS_PAGE_SIZE} />
      <CTAsection />
    </>
  );
}
