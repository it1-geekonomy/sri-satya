"use client";

import { useEffect } from "react";

type CmsImageLightboxProps = {
  src: string | null;
  alt: string;
  onClose: () => void;
};

export function CmsImageLightbox({ src, alt, onClose }: CmsImageLightboxProps) {
  useEffect(() => {
    if (!src) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#202020]/80 p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 inline-flex h-10 cursor-pointer items-center justify-center border border-white/40 bg-[#202020] px-4 font-55-roman text-sm tracking-[0.04em] text-white uppercase hover:bg-white hover:text-[#202020]"
      >
        Close
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="max-h-[90vh] max-w-[min(96vw,1400px)] object-contain"
        onClick={(event) => event.stopPropagation()}
      />
    </div>
  );
}
