"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { Typography } from "@/lib/Typography";

type Leader = {
  readonly name: string;
  readonly role: string;
  readonly image: string;
};

type LeaderCardsProps = {
  members: readonly Leader[];
};

/**
 * Leadership photos: black & white, colour + slight zoom when active.
 * Mouse (laptop/desktop): active on hover (CSS only).
 * Touch (phone/tablet, no hover): tap a card to make it active; tap it again, another card, or anywhere else to reset.
 */
export function LeaderCards({ members }: LeaderCardsProps) {
  const [activeName, setActiveName] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Tapping anywhere outside the cards turns the active photo back to black & white.
  useEffect(() => {
    if (!activeName) return;
    const reset = (event: globalThis.PointerEvent) => {
      if (!listRef.current?.contains(event.target as Node)) setActiveName(null);
    };
    document.addEventListener("pointerdown", reset);
    return () => document.removeEventListener("pointerdown", reset);
  }, [activeName]);

  const handleTap = (name: string) => (event: PointerEvent) => {
    if (event.pointerType === "mouse") return; // mouse users already get the hover effect
    setActiveName((current) => (current === name ? null : name));
  };

  return (
    <ul ref={listRef} className="mt-6 md:mt-8 lg:mt-12 2xl:mt-17 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 2xl:px-54">
      {members.map((member) => (
        <li key={member.name}>
          <figure
            data-active={activeName === member.name}
            onPointerUp={handleTap(member.name)}
            className="group relative aspect-7/8 overflow-hidden"
          >
            <Image
              src={member.image}
              alt={`${member.name}, ${member.role}`}
              fill
              sizes="(min-width: 1536px) 21vw, (min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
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
        </li>
      ))}
    </ul>
  );
}
