import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import type { BlogSummary } from "../types";

type BlogCardProps = {
  blog: BlogSummary;
};

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/**
 * Figma: Blogs → blog card (Component 57, 500 × 653).
 * The whole card is the link. Hover zooms the photo slightly (Figma hover variant).
 */
export function BlogCard({ blog }: BlogCardProps) {
  const { slug, title, category, blogDate, shortDescription, cardImageUrl } = blog;

  return (
    <Link
      href={`/blogs/${slug}`}
      className="group flex h-full flex-col border border-[#00000070] bg-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720]"
    >
      <div className="relative aspect-13/10 overflow-hidden">
        <Image
          src={cardImageUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 27vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover object-top transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
        />
        <Typography variant="caption-3" as="span" className="absolute top-0 right-0 bg-[#772427] px-2 py-3 font-55-roman tracking-[0.04em] text-[#ffffff]">
          {category}
        </Typography>
      </div>

      <div className="flex-1 px-5 pt-5 pb-6 lg:px-6 2xl:px-9 2xl:pt-7 2xl:pb-10">
        <Typography variant="body-3" as="h3" className="font-75-bold tracking-[-0.02em] normal-case text-[#000000]">
          {title}
        </Typography>
        <Typography variant="label-3" as="p" className="mt-2 font-45-light text-[#000000] normal-case">
          {shortDescription}
        </Typography>
      </div>

      <div className="border-t border-[#000000] px-5 pt-3 pb-2">
        <Typography variant="label-3" as="span" className="font-75-bold tracking-[-0.02em] text-[#000000]">
          <time dateTime={blogDate}>{dateFormat.format(new Date(blogDate))}</time>
        </Typography>
      </div>
    </Link>
  );
}
