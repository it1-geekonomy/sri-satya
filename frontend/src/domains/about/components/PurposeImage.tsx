"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

type PurposeImageProps = {
  src: string;
  alt: string;
  className?: string;
};

/**
 * Purpose & Values photo that zooms slightly (Figma hover: ~6%, ~1s).
 * Mouse (laptop/desktop): zooms on hover (CSS only).
 * Touch (phone/tablet, no hover): tap to zoom; tap again or anywhere else to zoom back.
 */
export function PurposeImage({ src, alt, className }: PurposeImageProps) {
  const [active, setActive] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Tapping anywhere outside this photo zooms it back.
  useEffect(() => {
    if (!active) return;
    const reset = (event: globalThis.PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setActive(false);
    };
    document.addEventListener("pointerdown", reset);
    return () => document.removeEventListener("pointerdown", reset);
  }, [active]);

  const handleTap = (event: PointerEvent) => {
    if (event.pointerType === "mouse") return; // mouse users already get the hover effect
    setActive((current) => !current);
  };

  return (
    <div
      ref={boxRef}
      data-active={active}
      onPointerUp={handleTap}
      className={cn("group relative aspect-3/1 w-full overflow-hidden", className)}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 45vw, 100vw"
        className="object-cover transition-transform duration-1000 ease-out group-hover:scale-106 group-data-[active=true]:scale-106 motion-reduce:transition-none"
      />
    </div>
  );
}
