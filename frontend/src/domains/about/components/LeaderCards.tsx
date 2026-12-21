"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { DragCarousel } from "@/shared/components/carousel/DragCarousel";
import type { Leader } from "../types";

type LeaderCardsProps = {
  members: Leader[];
};

/**
 * Leadership photos: black & white, colour + slight zoom when active.
 * Mouse (laptop/desktop): active on hover (CSS only).
 * Touch (phone/tablet, no hover): tap a card to make it active; tap it again, another card, or anywhere else to reset.
 *
 * Always a carousel (any number of members): swipe / drag + thin bars when the cards don't fit;
 * when they all fit (e.g. 3 on desktop) it is a plain row with no bars and no drag.
 * Cards per view follow the row's own width (@container): < 32rem 1 · ≥ 32rem 2 · ≥ 48rem (desktop) 3.
 * (2 per view only from 32rem, so names fit on one line — below that the cards were too narrow.)
 */
export function LeaderCards({ members }: LeaderCardsProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // Tapping anywhere outside the cards turns the active photo back to black & white.
  useEffect(() => {
    if (!activeId) return;
    const reset = (event: globalThis.PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setActiveId(null);
    };
    document.addEventListener("pointerdown", reset);
    return () => document.removeEventListener("pointerdown", reset);
  }, [activeId]);

  const handleTap = (id: string) => (event: PointerEvent) => {
    if (event.pointerType === "mouse") return; // mouse users already get the hover effect
    setActiveId((current) => (current === id ? null : id));
  };

  const cards = members.map((member) => (
    <figure
      key={member.id}
      data-active={activeId === member.id}
      onPointerUp={handleTap(member.id)}
      className="group relative mx-8 aspect-7/8 overflow-hidden @md:mx-16 @lg:mx-0"
    >
      <Image
        src={member.image}
        alt={`${member.name}, ${member.role}`}
        fill
        draggable={false}
        sizes="(min-width: 1536px) 21vw, (min-width: 1024px) 30vw, (min-width: 552px) 50vw, 100vw"
        className="object-cover grayscale transition duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0 group-data-[active=true]:scale-105 group-data-[active=true]:grayscale-0 motion-reduce:transition-none"
      />
      {/* Dark fade behind name/role so the white text is readable.
          Figma: Leadership card › Rectangle 46 (bottom third of the card, transparent → 45% black → black) */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent via-[#00000073] to-[#000000]"
      />
      <figcaption className="absolute inset-x-0 bottom-0 flex flex-col px-8 pb-5 text-[#ffffff]">
        <Typography variant="label-3" as="span" className="font-65-medium">
          {member.name}
        </Typography>
        <Typography variant="label-3" as="span" className="font-65-medium">
          {member.role}
        </Typography>
      </figcaption>
    </figure>
  ));

  return (
    <div ref={boxRef} className="@container mt-6 md:mt-8 lg:mt-12 2xl:mt-17 2xl:px-54">
      <DragCarousel label="Leadership team" slideClassName="basis-full @lg:basis-1/2 @3xl:basis-1/3" gutter={7} tone="light">
        {cards}
      </DragCarousel>
    </div>
  );
}
