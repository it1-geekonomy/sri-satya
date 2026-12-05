"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  HOME_ABOUT_CONTENT,
  HOME_ABOUT_COUNT_DURATION_MS,
  HOME_ABOUT_IMAGES,
  HOME_ABOUT_PAD_X,
  HOME_ABOUT_RULER,
  HOME_ABOUT_RULER_COLOR,
  HOME_ABOUT_STATS,
  HOME_ABOUT_VIEWERS,
  type HomeAboutStat,
} from "@/domains/home/constants/aboutus";

/* ───────────────────────────── Icons ───────────────────────────── */

type IconProps = { className?: string };

function Icon({ path, className }: IconProps & { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={path} />
    </svg>
  );
}

const ArrowIcon = (props: IconProps) => <Icon path="M4 12h16M14 6l6 6-6 6" {...props} />;
const PlusIcon = (props: IconProps) => <Icon path="M12 5v14M5 12h14" {...props} />;

/* ───────────────────────────── Count-up hook ───────────────────────────── */

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Counts from 0 to `target` once the element is scrolled into view. Jumps straight to `target` if the user prefers reduced motion. */
function useCountUp<T extends HTMLElement>(target: number, duration: number) {
  const ref = useRef<T>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(target);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          setCount(Math.round(target * easeOutCubic(progress)));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target, duration]);

  return { ref, count };
}

/* ───────────────────────────── Pieces ───────────────────────────── */

function Stat({ value, minDigits, suffix, label }: HomeAboutStat) {
  const { ref, count } = useCountUp<HTMLDivElement>(value, HOME_ABOUT_COUNT_DURATION_MS);
  const format = (n: number) => `${String(n).padStart(minDigits, "0")}${suffix}`;

  return (
    <div ref={ref}>
      <Typography as="p" variant="heading-1" className="font-55-roman text-white">
        {/* Screen readers get the final value; the animated one is hidden from them. */}
        <span className="sr-only">{format(value)}</span>
        <span aria-hidden="true" className="inline-grid tabular-nums">
          {/* Invisible final value reserves the width, so nothing shifts while counting. */}
          <span className="invisible col-start-1 row-start-1">{format(value)}</span>
          <span className="col-start-1 row-start-1">{format(count)}</span>
        </span>
      </Typography>

      <Typography as="p" variant="body-2" className="mt-[clamp(4px,0.6vw,12px)] font-45-light text-white font-thin">
        {label}
      </Typography>
    </div>
  );
}

function Viewers() {
  const size = "size-[clamp(24px,1.9vw,36px)]";
  const overlap = "-ml-[clamp(6px,0.6vw,12px)] first:ml-0";

  return (
    <div className="flex items-center gap-[clamp(8px,0.8vw,16px)]">
      <div className="flex items-center">
        {HOME_ABOUT_VIEWERS.map((viewer) => (
          <span
            key={viewer.src}
            className={`relative block ${size} ${overlap} overflow-hidden rounded-full ring-2 ring-[var(--about-bg)]`}
          >
            <Image src={viewer.src} alt="" fill sizes="36px" className="object-cover" />
          </span>
        ))}
        <span
          aria-hidden="true"
          className={`flex ${size} ${overlap} items-center justify-center rounded-full bg-white/30 text-white ring-2 ring-[var(--about-bg)]`}
        >
          <PlusIcon className="size-1/2" />
        </span>
      </div>

      <Typography as="p" variant="body-4" className="font-55-roman text-white font-light tracking-[1.1]">
        {HOME_ABOUT_CONTENT.reviews}
      </Typography>
    </div>
  );
}

type PhotoProps = { src: string; alt: string; className: string };

function Photo({ src, alt, className }: PhotoProps) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
    </div>
  );
}

function Ruler({ className = "" }: { className?: string }) {
  const patternId = useId().replace(/:/g, "");
  const { height, tile, step, lineWidth, heights } = HOME_ABOUT_RULER;

  return (
    <svg aria-hidden="true" width="100%" height={height} className={`block ${className}`}>
      <defs>
        <pattern id={patternId} width={tile} height={height} patternUnits="userSpaceOnUse">
          {heights.map((lineHeight, i) => (
            <rect
              key={i}
              x={i * step}
              y={height - lineHeight}
              width={lineWidth}
              height={lineHeight}
              fill={HOME_ABOUT_RULER_COLOR.fill}
              fillOpacity={HOME_ABOUT_RULER_COLOR.opacity}
            />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/* ───────────────────────────── Section ───────────────────────────── */

export default function HomeAbout() {
  return (
    <section
      aria-label="About Sri Satya Constructions"
      className="relative overflow-hidden bg-[var(--about-bg)] text-white [--about-bg:#6B1720]"
    >
      <div className={`${HOME_ABOUT_PAD_X} pt-[clamp(40px,5.2vw,100px)]`}>
        {/*
          < 1024px : label → text → two photos side by side
          ≥ 1024px : three columns. Left = label + photo, middle = text (spans both rows),
                     right = tall photo. Every spacing is a clamp, so it scales with the screen.
        */}
        <div className="grid grid-cols-2 gap-x-[clamp(16px,4.2vw,80px)] gap-y-[clamp(24px,3vw,48px)] lg:grid-cols-[1fr_1.78fr_1fr]">
          {/* Label */}
          <div className="col-span-2 flex items-center gap-[clamp(8px,0.6vw,12px)] lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:self-start">
            <span aria-hidden="true" className="block size-[clamp(8px,0.6vw,12px)] bg-white" />
            <Typography as="p" variant="body" className="font-55-roman text-white uppercase leading-[1.1] tracking-[5] font-light">
              {HOME_ABOUT_CONTENT.label}
            </Typography>
          </div>

          {/* Text column */}
          <div className="col-span-2 flex flex-col justify-between gap-[clamp(24px,3.5vw,64px)] lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="flex flex-col items-start">
              <Typography as="h2" variant="heading-5" className="font-55-roman text-white font-regular tracking-[1.1]">
                {HOME_ABOUT_CONTENT.heading}
              </Typography>

              <Typography
                as="p"
                variant="body-3"
                className="mt-[clamp(12px,1.5vw,30px)] font-45-light tracking-[1.1] text-white/67 font-thin"
              >
                {HOME_ABOUT_CONTENT.description}
              </Typography>

              <Typography
                as={Link}
                variant="body"
                href={HOME_ABOUT_CONTENT.button.href}
                className="group mt-[clamp(16px,2.6vw,50px)] inline-flex h-[clamp(40px,3.3vw,63px)] items-center gap-[clamp(8px,0.8vw,16px)] bg-white px-[clamp(16px,1.4vw,28px)] font-55-roman text-black transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {HOME_ABOUT_CONTENT.button.label}
                <ArrowIcon className="size-[clamp(16px,1.2vw,24px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
              </Typography>
            </div>

            <div className="flex flex-col items-start gap-[clamp(10px,1.4vw,28px)]">
              <Viewers />

              <Typography as="p" variant="body" className="font-45-light text-white tracking-[1.1] font-thin">
                {HOME_ABOUT_CONTENT.summary}
              </Typography>
            </div>
          </div>

          {/* Photos */}
          <Photo
            {...HOME_ABOUT_IMAGES.primary}
            className="lg:col-start-1 lg:row-start-2 lg:aspect-[164/172] lg:self-end"
          />
          <Photo
            {...HOME_ABOUT_IMAGES.secondary}
            className="lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:aspect-[163/232] lg:self-center"
          />
        </div>

        {/* Stats */}
        <div className="mt-[clamp(40px,9.5vw,184px)] grid grid-cols-2 justify-items-center gap-x-6 gap-y-[clamp(24px,4vw,48px)] text-center lg:flex lg:justify-between lg:justify-items-stretch lg:text-left">
          {HOME_ABOUT_STATS.map((stat) => (
            <Stat key={stat.label} {...stat} />
          ))}
        </div>
      </div>

      {/* Ruler lines (white, 18%) */}
      <Ruler className="mt-[clamp(32px,6vw,115px)]" />
    </section>
  );
}