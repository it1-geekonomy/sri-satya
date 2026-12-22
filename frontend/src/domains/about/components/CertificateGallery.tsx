"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { DragCarousel } from "@/shared/components/carousel/DragCarousel";
import type { Certificate } from "../types";

type CertificateGalleryProps = {
  certificates: Certificate[];
};

/** White close button on the dark full-screen view. */
const VIEWER_BUTTON =
  "fixed z-10 flex items-center justify-center text-[#ffffff] transition-opacity duration-300 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffffff] motion-reduce:transition-none";

/**
 * Certificate row + full-screen view.
 * Row: phones 2 at a time, tablet/desktop 4 in a row (dots only when more than fit) — drag, swipe or pill dots.
 * Click / tap a certificate → it opens larger on a dark background, whole and uncut (any shape).
 * Close with ✕, Esc or a click outside the image.
 */
export function CertificateGallery({ certificates }: CertificateGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const current = openIndex === null ? null : certificates[openIndex];

  // Open / close the native <dialog> (it handles focus, Esc and screen readers), and stop the page behind from scrolling.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openIndex !== null && !dialog.open) dialog.showModal();
    if (openIndex === null && dialog.open) dialog.close();
    document.documentElement.classList.toggle("overflow-hidden", openIndex !== null);
  }, [openIndex]);

  // A click on the dark area (the dialog itself, not the image or buttons) closes it.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) setOpenIndex(null);
  };

  return (
    <>
      <DragCarousel
        label="Certifications"
        slideClassName="basis-1/2 @2xl:basis-1/4"
        gutter={6}
        tone="dark"
        // Sizes follow the row's own width (@container), all in one system so they never override each other:
        // phones → 2 (tap one to see it full screen), row ≥ 42rem (tablet/desktop) → 4.
        className="@container"
      >
        {certificates.map((certificate, index) => (
          <button
            key={certificate.id}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`${certificate.alt} — view larger`}
            className="relative block aspect-5/7 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] md:cursor-zoom-in"
          >
            {/* Every image fills the same 5:7 box (Figma 264×367); upload portrait (≈ 5:7 / A4) so nothing is trimmed. */}
            <Image
              src={certificate.src}
              alt=""
              fill
              draggable={false}
              sizes="(min-width: 1280px) 15vw, (min-width: 768px) 25vw, 50vw"
              className="object-cover"
            />
          </button>
        ))}
      </DragCarousel>

      <dialog
        ref={dialogRef}
        aria-label="Certificate"
        onClose={() => setOpenIndex(null)}
        onClick={closeOnBackdrop}
        className="m-auto border-0 bg-transparent p-0 backdrop:bg-[#000000d9]"
      >
        {current && (
          // Whole certificate, any shape, never cut — kept smaller than the screen so it sits inside with room around it.
          <div className="relative h-[60dvh] w-[75vw]">
            <Image src={current.src} alt={current.alt} fill sizes="75vw" className="object-contain" />
          </div>
        )}

        <button
          type="button"
          aria-label="Close"
          onClick={() => setOpenIndex(null)}
          className={cn(VIEWER_BUTTON, "top-4 right-4 size-12 text-3xl")}
        >
          <span aria-hidden>✕</span>
        </button>
      </dialog>
    </>
  );
}
