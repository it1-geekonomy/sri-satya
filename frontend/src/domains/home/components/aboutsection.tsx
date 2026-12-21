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
  HOME_ABOUT_VIEWERS,
} from "@/domains/home/constants/aboutus";
import { useHomeStats } from "@/domains/home/hooks/useHomeStats";
import type { HomeStat } from "@/lib/api/homeStats";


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

/** Subscribes to the user's reduced-motion preference. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function Stat({ stat }: { stat: HomeStat }) {
  // Text that can't be counted (e.g. "24/7") has value = null and is shown exactly as typed in the CMS.
  const { ref, count } = useCountUp<HTMLDivElement>(stat.value ?? 0, HOME_ABOUT_COUNT_DURATION_MS);
  const format = (n: number) => `${stat.prefix}${String(n).padStart(stat.minDigits, "0")}${stat.suffix}`;
  const finalText = stat.value === null ? stat.raw : format(stat.value);

  return (
    <div ref={ref}>
      <Typography as="p" variant="heading-1" className="font-55-roman text-white">
        {/* Screen readers get the final value; the animated one is hidden from them. */}
        <span className="sr-only">{finalText}</span>
        <span aria-hidden="true" className="inline-grid tabular-nums">
          {/* Invisible final value reserves the width, so nothing shifts while counting. */}
          <span className="invisible col-start-1 row-start-1">{finalText}</span>
          <span className="col-start-1 row-start-1">{stat.value === null ? stat.raw : format(count)}</span>
        </span>
      </Typography>

      <Typography as="p" variant="body-2" className="mt-[clamp(4px,0.6vw,12px)] font-45-light text-white font-thin">
        {stat.label}
      </Typography>
    </div>
  );
}

function Viewers({ className = "" }: { className?: string }) {
  const size = "size-[clamp(24px,1.9vw,36px)]";
  const overlap = "-ml-[clamp(6px,0.6vw,12px)] first:ml-0";

  return (
    <div className={`flex items-center gap-[clamp(8px,0.8vw,16px)] ${className}`}>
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


const RULER_WAVE_DURATION_S = 1.2; // one full up/down cycle
const RULER_WAVE_STAGGER_S = 0.1; // delay between neighbouring bars
const RULER_MIN_SCALE = 1; // resting point: the bar's own height (never goes below it)
const RULER_MAX_SCALE = 1.35; // highest point: 135% of the bar's own height (capped to svg height)

function Ruler({ className = "" }: { className?: string }) {
  const patternId = useId().replace(/:/g, "");
  const reduced = usePrefersReducedMotion();
  const { height, tile, step, lineWidth, heights } = HOME_ABOUT_RULER;

  // Smooth in/out easing for each of the two segments (up, down)
  const splines = "0.45 0 0.55 1; 0.45 0 0.55 1";

  return (
    <svg aria-hidden="true" width="100%" height={height} className={`block ${className}`}>
      <defs>
        <pattern id={patternId} width={tile} height={height} patternUnits="userSpaceOnUse">
          {heights.map((lineHeight, i) => {
            const low = lineHeight * RULER_MIN_SCALE;
            const high = Math.min(height, lineHeight * RULER_MAX_SCALE);
            const begin = `-${(i * RULER_WAVE_STAGGER_S).toFixed(2)}s`;

            return (
              <rect
                key={i}
                x={i * step}
                y={height - lineHeight}
                width={lineWidth}
                height={lineHeight}
                fill={HOME_ABOUT_RULER_COLOR.fill}
                fillOpacity={HOME_ABOUT_RULER_COLOR.opacity}
              >
                {!reduced && (
                  <>
                    <animate
                      attributeName="height"
                      values={`${low};${high};${low}`}
                      keyTimes="0;0.5;1"
                      calcMode="spline"
                      keySplines={splines}
                      dur={`${RULER_WAVE_DURATION_S}s`}
                      begin={begin}
                      repeatCount="indefinite"
                    />
                    {/* y moves with height so the bars stay anchored to the bottom */}
                    <animate
                      attributeName="y"
                      values={`${height - low};${height - high};${height - low}`}
                      keyTimes="0;0.5;1"
                      calcMode="spline"
                      keySplines={splines}
                      dur={`${RULER_WAVE_DURATION_S}s`}
                      begin={begin}
                      repeatCount="indefinite"
                    />
                  </>
                )}
              </rect>
            );
          })}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}


export default function HomeAbout() {
  // Stats come only from the CMS. Nothing is shown while loading, if none are published, or if the request fails.
  const { stats } = useHomeStats();

  return (
    <section
      aria-label="About Sri Satya Constructions"
      className="relative overflow-hidden bg-[var(--about-bg)] text-white [--about-bg:#6B1720]"
    >
      <div className={`${HOME_ABOUT_PAD_X} pt-[clamp(40px,5.2vw,100px)]`}>
        <div className="grid grid-cols-2 gap-x-[clamp(16px,4.2vw,80px)] gap-y-[clamp(24px,3vw,48px)] lg:grid-cols-[1fr_1.78fr_1fr]">
          {/* Label */}
          <div className="col-span-2 flex items-center gap-[clamp(8px,0.6vw,12px)] max-sm:justify-center lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:self-start">
            <span aria-hidden="true" className="block size-[clamp(8px,0.6vw,12px)] bg-white" />
            <Typography as="p" variant="body" className="font-55-roman text-white uppercase leading-[1.1] tracking-[5] font-light">
              {HOME_ABOUT_CONTENT.label}
            </Typography>
          </div>

          {/* Text column */}
          <div className="col-span-2 flex flex-col justify-between gap-[clamp(24px,3.5vw,64px)] lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="flex flex-col items-start">
              {/* Heading, description and summary are all plain left-aligned at full width at every breakpoint. */}
              <div className="max-sm:w-full">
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
              </div>

              <Typography
                as={Link}
                variant="body"
                href={HOME_ABOUT_CONTENT.button.href}
                className="group mt-[clamp(16px,2.6vw,50px)] inline-flex h-[clamp(40px,3.3vw,63px)] items-center gap-[clamp(8px,0.8vw,16px)] bg-white px-[clamp(16px,1.4vw,28px)] font-55-roman text-black transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white max-sm:self-center"
              >
                {HOME_ABOUT_CONTENT.button.label}
                <ArrowIcon className="size-[clamp(16px,1.2vw,24px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
              </Typography>
            </div>

            <div className="flex flex-col items-start gap-[clamp(10px,1.4vw,28px)]">
              <Viewers className="max-sm:self-center" />

              {/* Left-aligned at every breakpoint (no max-sm overrides) */}
              <Typography as="p" variant="body" className="font-45-light text-white tracking-[1.1] font-thin">
                {HOME_ABOUT_CONTENT.summary}
              </Typography>
            </div>
          </div>

          {/* Photos
              < 1024px : 75% of each column, pushed towards the centre line so the pair sits centred side by side
              ≥ 1024px : original desktop placement */}
          <Photo
            {...HOME_ABOUT_IMAGES.primary}
            className="w-3/4 justify-self-end lg:w-full lg:justify-self-auto lg:col-start-1 lg:row-start-2 lg:aspect-[164/172] lg:self-end"
          />
          <Photo
            {...HOME_ABOUT_IMAGES.secondary}
            className="w-3/4 justify-self-start lg:w-full lg:justify-self-auto lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:aspect-[163/232] lg:self-center"
          />
        </div>

        {/* Stats (from the CMS) */}
        {stats.length > 0 && (
          <div className="mt-[clamp(40px,9.5vw,184px)] grid grid-cols-2 justify-items-center gap-x-6 gap-y-[clamp(24px,4vw,48px)] text-center lg:flex lg:justify-between lg:justify-items-stretch lg:text-left">
            {stats.map((stat) => (
              <Stat key={stat.id} stat={stat} />
            ))}
          </div>
        )}
      </div>

      {/* Ruler lines (white, 18%), animated as an up/down wave */}
      <Ruler className="mt-[clamp(32px,6vw,115px)]" />
    </section>
  );
}