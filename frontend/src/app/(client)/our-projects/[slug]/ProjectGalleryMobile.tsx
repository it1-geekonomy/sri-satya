"use client";

import Image from "next/image";
import SwipeCarousel from "@/shared/components/carousel-pagination/SwipeCarousel";

export default function ProjectGalleryMobile({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  if (images.length === 0) return null;

  return (
    <SwipeCarousel
      ariaLabel={`${title} gallery images`}
      paginationLabel={`${title} gallery images pagination`}
      itemLabel="gallery image"
      counterLabel="Image"
      scrollIntoViewId="project-media"
      className="flex min-w-0 flex-col gap-6 sm:hidden"
      trackClassName="gap-7"
      initialPageCount={images.length}
    >
      {images.map((image, index) => (
        <div
          key={`${index}-${image}`}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${images.length}`}
          className="relative aspect-14/9 w-full shrink-0 snap-start snap-always overflow-hidden"
        >
          <Image
            src={image}
            alt={`${title} gallery image ${index + 1}`}
            fill
            sizes="(max-width: 639px) calc(100vw - 48px), 1px"
            draggable={false}
            className="object-cover"
          />
        </div>
      ))}
    </SwipeCarousel>
  );
}
