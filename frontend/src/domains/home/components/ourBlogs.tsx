import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  BLOGS_CAROUSEL_LABEL,
  BLOGS_CTA,
  BLOGS_HEADING,
  BLOGS_LABEL,
  BLOG_POSTS,
  BLOG_READ_MORE_LABEL,
  type BlogPost,
} from "@/domains/home/constants/ourblogs";
import BlogCarousel from "./BlogCarousel";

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

function BlogCard({ post }: { post: BlogPost }) {
  const { day, month, title, description, href, image } = post;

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
          <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
        </div>

        <Typography as="h3" variant="heading-5" className="mt-[clamp(16px,1.6vw,28px)] font-55-roman text-[#1D1D1D] tracking-[1.1]">
          {title}
        </Typography>

        <Typography as="p" variant="body" className="mt-3 font-55-roman text-[#787878]">
          {description}
        </Typography>

        <div className="mt-auto pt-[clamp(16px,1.6vw,28px)]">
          <OutlineLinkButton href={href}>{BLOG_READ_MORE_LABEL}</OutlineLinkButton>
        </div>
      </div>
    </article>
  );
}

export default function OurBlogs() {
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
        <BlogCarousel label={BLOGS_CAROUSEL_LABEL}>
          {BLOG_POSTS.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </BlogCarousel>
      </div>
    </section>
  );
}