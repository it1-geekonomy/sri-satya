import { Container } from "@/shared/components/container/Container";
import { LoadMoreFooter } from "@/shared/components/load-more/LoadMoreFooter";
import type { BlogSummary } from "../types";
import { BlogCard } from "./BlogCard";

type BlogsGridProps = {
  blogs: BlogSummary[];
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  autoLoad: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
};

/**
 * Figma: Blogs → cards grid (Frame 217) — 3 cards per row on desktop, "Load more" below.
 * Paging (Load more → auto-load on scroll, Loading…, Try again) comes from the shared LoadMoreFooter.
 */
export function BlogsGrid({ blogs, ...paging }: BlogsGridProps) {
  return (
    <section aria-label="Blogs" className="bg-[#ffffff]">
      <Container className="pt-12 pb-16 lg:pt-16 2xl:pt-23 2xl:pb-17">
        <ul className="grid gap-6 sm:grid-cols-2 lg:gap-8 xl:grid-cols-3 2xl:gap-x-13 2xl:gap-y-11 2xl:px-10">
          {blogs.map((blog) => (
            <li key={blog.slug}>
              <BlogCard blog={blog} />
            </li>
          ))}
        </ul>

        <LoadMoreFooter {...paging} />
      </Container>
    </section>
  );
}
