import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogs, getBlogBySlug, getRelatedBlogs } from "@/shared/constants/blogslug";
import BlogInfo from "@/app/(client)/blogs/[slug]/BlogInfo";
import RelatedBlogsHeading from "@/app/(client)/blogs/[slug]/RelatedBlogsHeading";
import CtaSection from "@/shared/components/CTAsection";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";

// Wait for the blog content without a loading screen.
export const instant = false;

type BlogPageProps = {
  params: Promise<{ slug: string }>;
};

function requireBlog(slug: string) {
  const blog = getBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  return blog;
}

export function generateStaticParams() {
  return blogs.map((blog) => ({
    slug: blog.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = requireBlog(slug);
  const path = `/blog/${blog.slug}`;

  return {
    title: blog.title,
    description: blog.subtitle,
    alternates: {
      // Set SITE_URL to the production origin for absolute canonical URLs.
      canonical: process.env.SITE_URL
        ? new URL(path, process.env.SITE_URL).toString()
        : path,
    },
  };
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const blog = requireBlog(slug);
  const relatedBlogs = getRelatedBlogs(blog);

  return (
    <article className="flex w-full flex-1 flex-col bg-white">
      <PageBanner image={blog.heroImage} alt={blog.heroImageAlt} />
      <BlogInfo blog={blog} />
      <RelatedBlogsHeading blogs={relatedBlogs} />
      <CtaSection />
    </article>
  );
}
