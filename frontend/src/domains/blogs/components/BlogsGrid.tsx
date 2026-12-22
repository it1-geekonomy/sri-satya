import { Container } from "@/shared/components/container/Container";
import { LoadMoreFooter } from "@/shared/components/load-more/LoadMoreFooter";
import { Reveal } from "@/shared/components/reveal/Reveal";
import type { BlogSummary } from "../types";
import { BlogCard } from "./BlogCard";
import { BlogCardSkeleton } from "./BlogCardSkeleton";

type BlogsGridProps = {
  blogs: BlogSummary[];
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  autoLoad: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
};

/** Same grid for real cards and skeletons: 1 / 2 / 3 per row. */
const GRID = "grid gap-6 sm:grid-cols-2 lg:gap-8 xl:grid-cols-3 2xl:gap-x-13 2xl:gap-y-11 2xl:px-10";

/**
 * One row of skeleton cards while blogs load: 1 on phones, 2 on tablets, 3 on desktop (exactly one row).
 * `withGap` = it sits under existing cards, so it gets the same space as between card rows.
 */
function SkeletonRow({ withGap }: { withGap: boolean }) {
  return (
    <ul className={withGap ? `${GRID} mt-6 lg:mt-8 2xl:mt-11` : GRID}>
      <li>
        <BlogCardSkeleton />
      </li>
      <li className="hidden sm:block">
        <BlogCardSkeleton />
      </li>
      <li className="hidden xl:block">
        <BlogCardSkeleton />
      </li>
    </ul>
  );
}

/**
 * Figma: Blogs → cards grid (Frame 217) — 3 cards per row on desktop, "Load more" below.
 * First 9 + "Load more" → after one click, the next 9 load each time the user scrolls to the end.
 * While loading: a row of skeleton cards. Each card fades in as it scrolls into view.
 */
export function BlogsGrid({ blogs, ...paging }: BlogsGridProps) {
  return (
    <section aria-label="Blogs" className="bg-[#ffffff]">
      <Container className="pt-12 pb-16 lg:pt-16 2xl:pt-23 2xl:pb-17">
        {blogs.length > 0 && (
          <ul className={GRID}>
            {blogs.map((blog, index) => (
              <li key={blog.slug}>
                <Reveal index={index}>
                  <BlogCard blog={blog} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}

        <LoadMoreFooter {...paging} waitForScroll loadingIndicator={<SkeletonRow withGap={blogs.length > 0} />} />
      </Container>
    </section>
  );
}
