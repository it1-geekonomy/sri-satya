"use client";

import { useId, useState } from "react";
import Image from "next/image";
import CarouselPagination from "@/shared/components/carousel-pagination/CarouselPagination";
import ProjectGalleryMobile from "./ProjectGalleryMobile";

const IMAGES_PER_PAGE = 6;

export default function ProjectGalleryPages({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [page, setPage] = useState(0);
  const gridId = useId();
  const pageCount = Math.ceil(images.length / IMAGES_PER_PAGE);
  const currentPage = Math.min(page, Math.max(0, pageCount - 1));
  const pages = Array.from({ length: pageCount }, (_, index) =>
    images.slice(index * IMAGES_PER_PAGE, (index + 1) * IMAGES_PER_PAGE),
  );

  if (images.length === 0) return null;

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    document.getElementById("project-media")?.scrollIntoView({
      behavior,
      block: "start",
    });
  };

  return (
    <div className="pt-3 md:pt-5 lg:pt-10">
      <ProjectGalleryMobile images={images} title={title} />
      <div className="hidden min-w-0 flex-col gap-6 sm:flex">
        <div
          id={gridId}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${title} gallery pages`}
          tabIndex={0}
          className="relative w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {/* Only the active page sets the height, so shorter pages stay compact. */}
          {pages.map((pageImages, pageIndex) => (
            <div
              key={pageIndex}
              role="group"
              aria-roledescription="slide"
              aria-label={`Page ${pageIndex + 1} of ${pageCount}`}
              aria-hidden={pageIndex !== currentPage}
              style={{ transform: `translateX(calc(${pageIndex - currentPage} * (100% + 1.75rem)))` }}
              className={`grid w-full min-w-0 grid-cols-2 gap-4 lg:gap-7 transition-transform duration-500 ease-in-out motion-reduce:transition-none lg:grid-cols-3 ${pageIndex === currentPage ? "relative" : "absolute inset-x-0 top-0"}`}
            >
              {pageImages.map((image, index) => (
                <div key={`${index}-${image}`} className="relative aspect-14/9 overflow-hidden">
                  <Image
                    src={image}
                    alt={`${title} gallery image ${pageIndex * IMAGES_PER_PAGE + index + 1}`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>

        <CarouselPagination
          label={`${title} gallery pagination`}
          itemLabel="gallery page"
          controlsId={gridId}
          current={currentPage}
          total={pageCount}
          onChange={changePage}
        />
      </div>
    </div>
  );
}
