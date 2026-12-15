import { Typography } from "@/lib/Typography";
import type { BlogSummary } from "@/domains/blogs/types";
import { BlogCard } from "@/domains/blogs/components/BlogCard";
import RelatedBlogsCarousel from "./RelatedBlogsCarousel";

export default function RelatedBlogsHeading({
  blogs,
}: {
  blogs: BlogSummary[];
}) {
  if (blogs.length === 0) return null;

  return (
    <section
      id="explore-insights"
      aria-labelledby="explore-insights-title"
      className="flex w-full scroll-mt-26 justify-center bg-white"
    >
      <div className="flex w-full max-w-[2200px] flex-col px-6 pb-10 md:px-12 lg:px-16 xl:px-28">
        <div className="flex items-center gap-1.5 max-md:justify-center">
          <span aria-hidden="true" className="size-2.5 bg-[#6B1720] sm:size-3.75" />
          <Typography variant="label-2" className="leading-none font-normal text-black">
            Related
          </Typography>
        </div>
        <Typography
          variant="heading-1"
          as="h2"
          id="explore-insights-title"
          className="pt-1 uppercase text-black max-md:text-center"
        >
          Explore Insights
        </Typography>
        <RelatedBlogsCarousel key={blogs.map((blog) => blog.slug).join(",")}>
          {blogs.map((blog) => (
            <BlogCard key={blog.slug} blog={blog} />
          ))}
        </RelatedBlogsCarousel>
      </div>
    </section>
  );
}
