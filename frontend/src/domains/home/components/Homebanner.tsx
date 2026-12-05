"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  HOME_BANNER_AUTOPLAY_MS,
  HOME_BANNER_CARD,
  HOME_BANNER_CONTENT,
  HOME_BANNER_GLASS_BG,
  HOME_BANNER_IMAGE_SIZE,
  HOME_BANNER_PAD_X,
  HOME_BANNER_SLIDES,
} from "@/domains/home/constants/home";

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
const ArrowUpRightIcon = (props: IconProps) => <Icon path="M7 17L17 7M8 7h9v9" {...props} />;

/* ───────────────────────────── Glass card ───────────────────────────── */

function GlassCard({ className = "" }: { className?: string }) {
  return (
    <div
      style={{ backgroundImage: HOME_BANNER_GLASS_BG }}
      className={`relative isolate aspect-[200/121] overflow-hidden backdrop-blur-md ${className}`}
    >
      {/* Portrait sits behind the text; object-contain so it is never cropped */}
      <Image
        src={HOME_BANNER_CARD.portrait}
        alt=""
        fill
        sizes="(min-width: 1280px) 434px, 340px"
        className="-z-10 object-contain object-right-bottom"
      />

      <div className="relative flex h-full flex-col justify-between p-[clamp(14px,1.3vw,28px)]">
        <Typography as="p" variant="heading-6" className="font-55-roman text-white uppercase">
          {HOME_BANNER_CARD.heading.map((word) => (
            <span key={word} className="block">
              {word}
            </span>
          ))}
        </Typography>

        <Typography as="p" variant="body" className="w-[clamp(10em,60%,12.5em)] font-45-light text-white">
          {HOME_BANNER_CARD.description}
        </Typography>
      </div>

      <Link
        href={HOME_BANNER_CARD.href}
        aria-label="Learn more about us"
        className="absolute right-[4%] bottom-[6.5%] flex size-[clamp(32px,3.2vw,61px)] items-center justify-center bg-white text-[#010000] transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <ArrowUpRightIcon className="size-1/2" />
      </Link>
    </div>
  );
}

/* ───────────────────────────── Slides ───────────────────────────── */

type SlideImageProps = { src: string; state: string; priority: boolean };

function SlideImage({ src, state, priority }: SlideImageProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative col-start-1 row-start-1 self-start max-lg:self-stretch transition-opacity duration-700 ease-in-out motion-reduce:transition-none xl:h-full xl:self-stretch ${state}`}
    >
      <Image
        src={src}
        alt=""
        width={HOME_BANNER_IMAGE_SIZE.width}
        height={HOME_BANNER_IMAGE_SIZE.height}
        sizes="100vw"
        priority={priority}
        className="block h-auto w-full select-none max-lg:absolute max-lg:inset-0 max-lg:h-full max-lg:object-cover max-lg:object-center xl:h-full xl:object-cover xl:object-center"
      />

      {/* Below 1024px the image covers the whole section (also under the card): a light overlay keeps the text legible. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.45),rgba(0,0,0,0.15)_45%,rgba(0,0,0,0.3))] lg:hidden"
      />
    </div>
  );
}

/* ───────────────────────────── Dots ───────────────────────────── */

type DotsProps = { count: number; active: number; onSelect: (index: number) => void };

function Dots({ count, active, onSelect }: DotsProps) {
  return (
    <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-[clamp(4px,0.5vw,10px)] xl:bottom-[1.5%]">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`Go to slide ${i + 1} of ${count}`}
          aria-current={i === active ? "true" : undefined}
          className="group flex items-center py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span
            className={`block h-[clamp(3px,0.25vw,5px)] rounded-xl transition-all duration-500 motion-reduce:transition-none ${
              i === active
                ? "w-[clamp(28px,4.3vw,83px)] bg-white"
                : "w-[clamp(10px,1.1vw,22px)] bg-white/40 group-hover:bg-white/70"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────────── Carousel state ───────────────────────────── */

function useCarousel(length: number, delay: number) {
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: -1 });

  const goTo = useCallback(
    (index: number) => setSlide((s) => (s.active === index ? s : { active: index, prev: s.active })),
    [],
  );

  // Timer restarts after every change (including dot clicks).
  useEffect(() => {
    if (length < 2) return;

    const id = window.setTimeout(() => {
      setSlide((s) => ({ active: (s.active + 1) % length, prev: s.active }));
    }, delay);

    return () => window.clearTimeout(id);
  }, [active, length, delay]);

  return { active, prev, goTo };
}

/* ───────────────────────────── Banner ───────────────────────────── */

export default function HomeBanner() {
  const { active, prev, goTo } = useCarousel(HOME_BANNER_SLIDES.length, HOME_BANNER_AUTOPLAY_MS);

  return (
    /*
      One grid cell holds both layers (images + content).

      < 1280px : image keeps its natural height at the top; the section grows with the content.
      ≥ 1280px : section height follows the image ratio (1920/880) but is capped to the visible
                 viewport (100svh − header), so the whole banner always fits on screen.
                 The image fills the full width with object-cover: it only trims a little from
                 the top and bottom when the screen is wider than the image ratio. No side gaps.

      Set --header-h on :root (or in your layout) to your real header height, e.g. 73px.
    */
    <section
      aria-roledescription="carousel"
      aria-label="Featured construction projects"
      className="relative grid w-full overflow-hidden bg-[#090204] text-white max-lg:min-h-[min(calc(100svh_-_var(--header-h,73px)),180vw)] xl:aspect-[1920/880] xl:max-h-[calc(100svh-var(--header-h,73px))] xl:grid-rows-[minmax(0,1fr)]"
    >
      {HOME_BANNER_SLIDES.map((slide, i) => (
        <SlideImage
          key={slide.src}
          src={slide.src}
          priority={i === 0}
          // Outgoing image stays opaque underneath while the new one fades in (no dark dip).
          state={i === active ? "z-[1] opacity-100" : i === prev ? "z-0 opacity-100" : "opacity-0"}
        />
      ))}

      {/* Content (fixed) */}
      <div
        className={`relative z-10 col-start-1 row-start-1 grid min-h-0 gap-6 ${HOME_BANNER_PAD_X} pt-[clamp(20px,4vw,80px)] pb-[clamp(32px,3.5vw,64px)] max-lg:flex max-lg:flex-col max-lg:justify-between max-lg:gap-8 max-lg:pt-[clamp(24px,5vw,80px)] max-lg:pb-[clamp(56px,9vw,72px)] lg:grid-cols-[1fr_auto] lg:gap-x-10 xl:grid-rows-[minmax(0,1fr)]`}
      >
        <div className="flex min-h-0 flex-col">
          {/* Flexible space: grows up to the Figma value, shrinks so the description and button always fit */}
          <div aria-hidden="true" className="hidden min-h-0 xl:block xl:max-h-[6.5vw] xl:flex-[1.4_1_0]" />

          <div>
            <Typography
              as="p"
              variant="body-4"
              className="font-65-medium tracking-[0.12em] text-white/[0.48] uppercase sm:tracking-[0.2em]"
            >
              {HOME_BANNER_CONTENT.label}
            </Typography>

            <Typography
              as="h1"
              variant="display-1"
              className="mt-[clamp(6px,0.7vw,14px)] font-45-light text-white uppercase"
            >
              {HOME_BANNER_CONTENT.headingLines.map((line) => (
                <span key={line} className="block leading-[1.4]">
                  {line}
                </span>
              ))}
              <span className="block leading-[1.4]">
                <span className="bg-[linear-gradient(to_right,#772427,#DD434800)] pr-[0.3em] pl-[0.05em] box-decoration-clone">
                  {HOME_BANNER_CONTENT.headingHighlight}
                </span>
              </span>
            </Typography>
          </div>

          <div aria-hidden="true" className="hidden min-h-3 xl:block xl:max-h-[4.6vw] xl:flex-[1_1_0]" />

          <div className="mt-[clamp(24px,4.6vw,88px)] flex flex-col items-start xl:mt-0">
            <Typography as="p" variant="body-2" className="font-55-roman text-white">
              {HOME_BANNER_CONTENT.description}
            </Typography>

            <Typography
              as={Link}
              variant="body-4"
              href={HOME_BANNER_CONTENT.button.href}
              className="group mt-[clamp(12px,1.5vw,30px)] inline-flex h-[clamp(44px,3.4vw,65px)] items-stretch self-start bg-white font-55-roman text-[#010000] uppercase transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <span className="flex items-center px-4">{HOME_BANNER_CONTENT.button.label}</span>
              <span className="flex w-[clamp(36px,2.8vw,54px)] shrink-0 items-center justify-center bg-[#772427] text-white">
                <ArrowIcon className="size-[clamp(20px,1.5vw,28px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
              </span>
            </Typography>
          </div>
        </div>

        <GlassCard className="w-[clamp(280px,100%,400px)] sm:self-end lg:w-[clamp(300px,24vw,434px)] lg:self-end" />
      </div>

      <Dots count={HOME_BANNER_SLIDES.length} active={active} onSelect={goTo} />
    </section>
  );
}