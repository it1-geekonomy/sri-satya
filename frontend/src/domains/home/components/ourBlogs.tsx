"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  BLOGS_CAROUSEL_LABEL,
  BLOGS_CTA,
  BLOGS_HEADING,
  BLOGS_LABEL,
  BLOG_READ_MORE_LABEL,
} from "@/domains/home/constants/ourblogs";
import type { HomeBlog } from "@/lib/api/homeBlogs";
import { useHomeBlogs } from "@/domains/home/hooks/useHomeBlogs";
import BlogCarousel from "./BlogCarousel";

const EMPTY_MESSAGE = "New articles will be published here soon.";

// Blog detail pages live under the same path as the "View all blogs" button, e.g. /blogs/<slug>
const blogHref = (slug: string) => `${BLOGS_CTA.href.replace(/\/$/, "")}/${slug}`;

function OutlineLinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Typography
      as={Link}
      href={href}
      variant="body"
      className="inline-flex items-center gap-2 border border-black px-[1em] py-[0.55em] font-55-roman whitespace-nowrap text-black uppercase transition-colors duration-200 hover:bg-[#6B1720] hover:text-white focus-visible:bg-black focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F] max-sm:text-xs sm:px-[1.25em] sm:py-[0.7em]"
    >
      {children}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[1.1em] shrink-0"
      >
        <path d="M4 12h16M14 6l6 6-6 6" />
      </svg>
    </Typography>
  );
}

function BlogCard({ post }: { post: HomeBlog }) {
  const { day, month, title, description, slug, imageSrc } = post;

  return (
    <article className="grid h-full grid-cols-[auto_1fr] gap-x-[clamp(12px,1.6vw,28px)] bg-[#FEF8F5] p-[clamp(16px,1.8vw,32px)] border border-[#FFE7DB]">
      {/* Date — Helvetica Neue LT Std 45 Light */}
      <div className="text-center">
        <Typography as="p" variant="heading-3" className="font-45-light text-black font-normal">
          {day}
        </Typography>
        <Typography as="p" variant="heading-3" className="font-45-light text-black">
          {month}
        </Typography>
      </div>

      <div className="flex min-w-0 flex-col">
        <div className="relative aspect-[2.2/1] w-full overflow-hidden">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={title}
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              // Images from the CMS are full URLs (R2 / CDN), so they skip the Next image optimizer
              unoptimized={/^https?:\/\//i.test(imageSrc)}
              className="object-cover"
            />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 bg-[#F0E4DE]" />
          )}
        </div>

        <Typography as="h3" variant="heading-5" className="mt-[clamp(16px,1.6vw,28px)] font-55-roman text-[#1D1D1D] tracking-[1.1]">
          {title}
        </Typography>

        <Typography as="p" variant="body" className="mt-3 font-55-roman text-[#787878]">
          {description}
        </Typography>

        <div className="mt-auto pt-[clamp(16px,1.6vw,28px)]">
          <OutlineLinkButton href={blogHref(slug)}>{BLOG_READ_MORE_LABEL}</OutlineLinkButton>
        </div>
      </div>
    </article>
  );
}

/* ───────────────────────── Blog list ───────────────────────── */

// Shown while the blogs load: same box colours as the cards, so the page does not jump.
function BlogListFallback() {
  return (
    <div
      aria-busy="true"
      className="min-h-[clamp(320px,34vw,600px)] border border-[#FFE7DB] bg-[#FEF8F5] motion-safe:animate-pulse"
    />
  );
}

function EmptyBlogs() {
  return (
    <Typography
      as="p"
      variant="body-2"
      role="status"
      className="border border-[#FFE7DB] bg-[#FEF8F5] px-6 py-[clamp(40px,6vw,96px)] text-center font-45-light text-[#787878]"
    >
      {EMPTY_MESSAGE}
    </Typography>
  );
}

/* ───────────────────────── Section (default export) ───────────────────────── */

export default function OurBlogs() {
  const { blogs, status } = useHomeBlogs();

  return (
    <section aria-label={BLOGS_HEADING} className="bg-white pb-[clamp(48px,6vw,110px)] px-[clamp(20px,8.036vw_-_34.3px,120px)]">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div className="max-sm:w-full max-sm:text-center">
          {/* Label — 55 Roman, tracking 5 */}
          <Typography as="p" variant="body" className="flex items-center gap-3 font-55-roman tracking-[5] text-black uppercase max-sm:justify-center">
            <span aria-hidden="true" className="size-2 shrink-0 bg-[#6B1720]" />
            {BLOGS_LABEL}
          </Typography>

          <Typography as="h2" variant="heading-2" className="mt-4 font-55-roman text-black uppercase max-sm:text-center">
            {BLOGS_HEADING}
          </Typography>
        </div>

        <div className="max-sm:flex max-sm:w-full max-sm:justify-center">
          <OutlineLinkButton href={BLOGS_CTA.href}>{BLOGS_CTA.label}</OutlineLinkButton>
        </div>
      </div>

      <div className="mt-[clamp(28px,3.6vw,64px)]">
        {status === "loading" ? (
          <BlogListFallback />
        ) : blogs.length === 0 ? (
          <EmptyBlogs />
        ) : (
          // The carousel is created only after the blogs have arrived, so it always starts with all of its cards.
          <BlogCarousel label={BLOGS_CAROUSEL_LABEL}>
            {blogs.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </BlogCarousel>
        )}
      </div>
    </section>
  );
}