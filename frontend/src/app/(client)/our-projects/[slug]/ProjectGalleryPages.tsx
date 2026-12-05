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
  const start = currentPage * IMAGES_PER_PAGE;
  const visibleImages = images.slice(start, start + IMAGES_PER_PAGE);

  if (images.length === 0) return null;

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    document.getElementById("project-media")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <>
      <ProjectGalleryMobile images={images} title={title} />
      <div className="hidden min-w-0 flex-col gap-6 sm:flex">
        <div
          id={gridId}
          className="grid grid-cols-1 gap-4 sm:gap-7 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleImages.map((image, index) => (
            <div
              key={`${start + index}-${image}`}
              className="relative aspect-14/9 overflow-hidden"
            >
              <Image
                src={image}
                alt={`${title} gallery image ${start + index + 1}`}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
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
    </>
  );
}
