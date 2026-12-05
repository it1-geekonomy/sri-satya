import { Typography } from "@/lib/Typography";
import type { Blog } from "@/shared/constants/blogtypes";

export default function BlogInfo({ blog }: { blog: Blog }) {
  return (
    <section aria-labelledby="blog-title" className="flex w-full justify-center">
      <div className="flex w-full max-w-[2200px] min-w-0 flex-col gap-6 px-6 py-10 md:px-12 md:py-14 lg:px-16 xl:px-28 xl:py-16">
        <header className="flex flex-col gap-6">
          <Typography
            variant="heading-2"
            as="h1"
            id="blog-title"
            className="text-black"
          >
            {blog.title}
          </Typography>
          <Typography variant="body-2" className="capitalize text-black">
            {blog.subtitle}
          </Typography>
        </header>
        <div className="flex flex-col gap-4">
          {blog.content.map((item, index) => {
            const key = `${blog.slug}-content-${index}`;

            if (item.type === "paragraph") {
              return (
                <Typography
                  key={key}
                  variant="body-3"
                  className="text-justify tracking-[0.04em] capitalize text-[#2C2C2C]"
                >
                  {item.text}
                </Typography>
              );
            }

            if (item.type === "image") {
              return (
                <img
                  key={key}
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className="my-4 block h-auto max-h-150 w-full object-contain object-center md:my-6"
                />
              );
            }

            return (
              <Typography
                key={key}
                variant={item.level === 2 ? "heading-4" : "heading-5"}
                as={item.level === 2 ? "h2" : "h3"}
                className="text-[#2C2C2C]"
              >
                {item.text}
              </Typography>
            );
          })}
        </div>
      </div>
    </section>
  );
}
