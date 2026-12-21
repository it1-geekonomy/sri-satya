import type { Metadata } from "next";
import CTAsection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { BlogsSection } from "@/domains/blogs/components/BlogsSection";
import { BLOGS_BANNER } from "@/domains/blogs/data";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Insights from Sri Satya Constructions on industrial, infrastructure and residential construction.",
};

export default function BlogsPage() {
  return (
    <>
      <PageBanner image={BLOGS_BANNER.image} mobileImage={BLOGS_BANNER.mobileImage} title={BLOGS_BANNER.title} />
      <BlogsSection />
      <CTAsection />
    </>
  );
}
