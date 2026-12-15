"use client";

import { useState } from "react";
import { Container } from "@/shared/components/container/Container";
import { ArrowButton } from "@/shared/components/arrow-button/ArrowButton";
import type { BlogSummary } from "../types";
import { BlogCard } from "./BlogCard";

type BlogsGridProps = {
  blogs: BlogSummary[];
  /** Cards shown at first, and added per "Load more" click. */
  pageSize: number;
};

/**
 * Figma: Blogs → cards grid (Frame 217) — 3 cards per row on desktop, "Load more" below.
 * "Load more" only shows while there are more posts to show.
 */
export function BlogsGrid({ blogs, pageSize }: BlogsGridProps) {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const hasMore = visibleCount < blogs.length;

  return (
    <section aria-label="Blogs" className="bg-[#ffffff]">
      <Container className="pt-12 pb-16 lg:pt-16 2xl:pt-23 2xl:pb-17">
        <ul className="grid gap-6 sm:grid-cols-2 lg:gap-8 xl:grid-cols-3 2xl:gap-x-13 2xl:gap-y-11 2xl:px-10">
          {blogs.slice(0, visibleCount).map((blog) => (
            <li key={blog.slug}>
              <BlogCard blog={blog} />
            </li>
          ))}
        </ul>

        {hasMore && (
          <div className="mt-10 flex justify-center lg:mt-12 2xl:mt-14">
            <ArrowButton onClick={() => setVisibleCount((count) => count + pageSize)}>Load more</ArrowButton>
          </div>
        )}
      </Container>
    </section>
  );
}
