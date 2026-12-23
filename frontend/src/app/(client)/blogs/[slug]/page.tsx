import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { BlogDetail } from "@/domains/blogs/components/BlogDetail";
import { blogs } from "@/shared/constants/blogslug";
import CtaSection from "@/shared/components/CTAsection";

// Wait for the blog content without a loading screen.
export const instant = false;

// The blog's own title is set in the browser once it loads (see BlogDetail).
type BlogPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  "use cache";
  cacheLife("minutes");

  const { slug } = await params;
  return {
    title: "Blog",
    alternates: { canonical: `/blogs/${slug}` },
  };
}

/**
 * Slugs built ahead of time (same as before). Any other slug, e.g. a new CMS blog, is rendered when someone opens it.
 */
export function generateStaticParams() {
  return blogs.map((blog) => ({ slug: blog.slug }));
}

/**
 * Blog detail: content comes from the CMS (admin → Blogs) by slug — see domains/blogs/components/BlogDetail.
 * The slug is read here on the server (as before) and passed down; the blog itself loads in the browser.
 */
export default async function BlogPage({ params }: BlogPageProps) {
  const { slug } = await params;

  return (
    <article className="flex w-full flex-1 flex-col bg-white">
      <BlogDetail slug={slug} />
      <CtaSection />
    </article>
  );
}
