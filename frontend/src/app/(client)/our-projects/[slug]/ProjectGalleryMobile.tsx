"use client";

import { useId, useRef, useState, type UIEvent } from "react";
import Image from "next/image";
import CarouselPagination from "@/shared/components/carousel-pagination/CarouselPagination";

function getPageStep(carousel: HTMLDivElement) {
  return carousel.clientWidth + (parseFloat(getComputedStyle(carousel).columnGap) || 0);
}

export default function ProjectGalleryMobile({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [imageIndex, setImageIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselId = useId();
  const currentImage = Math.min(imageIndex, Math.max(0, images.length - 1));

  if (images.length === 0) return null;

  const updateCurrentImage = (event: UIEvent<HTMLDivElement>) => {
    const carousel = event.currentTarget;
    if (carousel.clientWidth === 0) return;

    setImageIndex(
      Math.max(0, Math.min(images.length - 1, Math.round(carousel.scrollLeft / getPageStep(carousel)))),
    );
  };

  const changeImage = (index: number) => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth";
    carousel.scrollTo({
      left: index * getPageStep(carousel),
      behavior,
    });
    document.getElementById("project-media")?.scrollIntoView({
      behavior,
      block: "start",
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-6 sm:hidden">
      <div
        ref={carouselRef}
        id={carouselId}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} gallery images`}
        tabIndex={0}
        onScroll={updateCurrentImage}
        className="flex w-full snap-x snap-mandatory gap-7 overflow-x-auto overscroll-x-contain scrollbar-none focus-visible:outline-2 focus-visible:outline-offset-4"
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
      </div>

      {images.length > 1 && (
        <CarouselPagination
          label={`${title} gallery navigation`}
          itemLabel="gallery image"
          controlsId={carouselId}
          current={currentImage}
          total={images.length}
          onChange={changeImage}
          counterLabel="Image"
        />
      )}
    </div>
  );
}
