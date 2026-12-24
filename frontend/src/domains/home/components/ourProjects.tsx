"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  HOME_PROJECTS_CONTENT,
  HOME_PROJECTS_CTA,
  HOME_PROJECTS_PAD_X,
} from "@/domains/home/constants/ourprojects";
import { useHomeProjects } from "@/domains/home/hooks/useHomeProjects";
import { HOME_PROJECTS_VISIBLE, type HomeProjectCard } from "@/lib/api/homeProjects";

const EMPTY_MESSAGE = "New projects will be published here soon.";

// Project detail pages live under the same path as the "all projects" button, e.g. /our-projects/<slug>
const projectHref = (slug: string) => `${HOME_PROJECTS_CTA.button.href.replace(/\/$/, "")}/${slug}`;

function ArrowIcon({ className }: { className?: string }) {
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
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <Typography as="p" variant="body" className="font-55-roman text-[#676767] uppercase">
        {label}
      </Typography>
      <Typography as="p" variant="body" className="mt-[clamp(2px,0.3vw,6px)] font-55-roman text-[#1C1C1C] uppercase font-medium break-words">
        {value}
      </Typography>
    </div>
  );
}

/** Inside of one card (see CARD SIZE below). */
function ProjectCardContent({
  project,
  showReadMore = true,
}: {
  project: HomeProjectCard;
  showReadMore?: boolean;
}) {
  const { imageSrc, title, category, clientName, location, completionStatus, slug } = project;

  return (
    <div className="flex min-w-0 flex-1 flex-col md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:col-start-1 lg:row-start-1 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)]">
      {/* Image: fixed 4:3 area on mobile (same on every card), right column from md */}
      <div className="relative order-1 aspect-[4/3] w-full min-w-0 shrink-0 overflow-hidden max-md:max-h-[42svh] md:order-2 md:aspect-auto">
        <div className="absolute inset-0 flex items-center justify-center p-[clamp(12px,2.4vw,48px)]">
          <div className="relative aspect-[4/3] max-h-full w-full max-w-[100%] md:max-w-[95%] lg:max-w-[92%]">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={title}
                fill
                sizes="(min-width: 1024px) 45vw, (min-width: 768px) 55vw, 90vw"
                className="object-cover"
              />
            ) : (
              <div aria-hidden="true" className="absolute inset-0 bg-[#EBEBEB]" />
            )}
            {/* Completion status on the image, top-right (all screens) */}
            {completionStatus && (
              <Typography
                as="p"
                variant="body"
                className="absolute top-0 right-0 bg-[#6B1720] px-2 py-[clamp(6px,0.6vw,10px)] font-55-roman whitespace-nowrap text-[#FFFFFF] uppercase lg:px-4"
              >
                {completionStatus}
              </Typography>
            )}
          </div>
        </div>
      </div>

      {/* Info: takes any extra height on mobile, details and button stay at the bottom */}
      <div className="order-2 flex min-w-0 flex-1 flex-col justify-between gap-[clamp(20px,3vw,40px)] p-[clamp(16px,2.4vw,48px)] pt-0 md:order-1 md:border-r md:border-black md:pt-[clamp(16px,2.4vw,48px)]">
        <div className="flex flex-col items-start gap-[clamp(12px,1.6vw,32px)]">
          {category && (
            <Typography
              as="p"
              variant="body"
              className="bg-[#EBEBEB] px-[clamp(8px,0.9vw,16px)] py-[clamp(6px,0.6vw,10px)] font-55-roman text-black uppercase break-words"
            >
              {category}
            </Typography>
          )}

          <Typography as="h3" variant="heading-4" className="font-55-roman text-black uppercase break-words">
            <span className="block">{title}</span>
          </Typography>
        </div>

        <div className="flex flex-col gap-[clamp(16px,2vw,32px)]">
          {/* Two equal columns on mobile, so client and location line up on every card */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:flex md:flex-wrap md:gap-x-[clamp(24px,4vw,72px)]">
            {clientName && <Meta label={HOME_PROJECTS_CONTENT.clientLabel} value={clientName} />}
            {location && <Meta label={HOME_PROJECTS_CONTENT.locationLabel} value={location} />}
          </div>

          {showReadMore && (
            <Typography
              as={Link}
              variant="body-4"
              href={projectHref(slug)}
              className="group inline-flex w-fit items-center gap-[clamp(6px,0.6vw,10px)] border border-[#000000] bg-transparent px-[clamp(10px,1vw,16px)] py-[clamp(6px,0.6vw,10px)] font-55-roman text-[#000000] uppercase transition-colors duration-200 hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            >
              Read more
              <ArrowIcon className="size-[clamp(12px,1vw,18px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
            </Typography>
          )}
        </div>
      </div>
    </div>
  );
}

/*
  CARD SIZE
  The sizes below are MINIMUMS (a card is never cut off):
  - < 768px  : no fixed minimum. Height comes from the image + text.
  - 768-1023 : at least 400px (or the screen height, if that is smaller)
  - >= 1024  : a grid with one cell. An invisible spacer (ratio 1180 x 580, but never taller than the screen)
               holds the minimum height and the card content sits on top of it.
  On top of that, useEqualCardHeights() makes every card as tall as the tallest one.
*/
const CARD_BASE =
  "flex flex-col bg-white " +
  "md:min-h-[min(400px,calc(100svh_-_var(--projects-top)_-_24px))] " +
  "lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)] lg:before:col-start-1 lg:before:row-start-1 lg:before:block lg:before:w-full lg:before:aspect-[1180/580] lg:before:max-h-[calc(100svh_-_var(--projects-top)_-_24px)] lg:before:content-['']";

// Stacking effect: the card sticks to the top while the next one slides over it.
const STICKY = "sticky top-[var(--projects-top)] [@media(max-height:500px)]:relative";

/**
 * A card can only stack (stick) if it fits on the screen. A card taller than the screen would have its
 * lower part hidden under the next card, so it scrolls normally instead.
 */
function useStickyWhenItFits<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [fits, setFits] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // 40px = sticky top offset (max 32px) + a little air
    const check = () => setFits(element.offsetHeight <= window.innerHeight - 40);
    check();

    const observer = new ResizeObserver(check);
    observer.observe(element);
    window.addEventListener("resize", check);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", check);
    };
  }, []);

  return { ref, position: fits ? STICKY : "relative" };
}

/**
 * Makes every card as tall as the tallest one. With different heights, a short card sliding over a taller
 * one would leave the lower part of the taller card visible below it.
 * Each card is measured at its natural height, then all get that tallest height as their minimum.
 */
function useEqualCardHeights(containerRef: RefObject<HTMLElement | null>, cardCount: number) {
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || cardCount === 0) return;

    const measure = () => {
      const cards = Array.from(container.querySelectorAll<HTMLElement>("[data-project-card]"));
      if (cards.length === 0) return;

      cards.forEach((card) => {
        card.style.minHeight = "";
      });
      const tallest = Math.max(...cards.map((card) => card.offsetHeight));
      cards.forEach((card) => {
        card.style.minHeight = `${tallest}px`;
      });
    };

    measure();

    // Re-measure when the width changes (text wraps differently), the screen size changes or fonts finish loading.
    let lastWidth = container.clientWidth;
    const observer = new ResizeObserver(() => {
      if (container.clientWidth === lastWidth) return;
      lastWidth = container.clientWidth;
      measure();
    });
    observer.observe(container);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, cardCount]);
}

function ProjectCard({ project }: { project: HomeProjectCard }) {
  const { ref, position } = useStickyWhenItFits<HTMLElement>();

  return (
    <article ref={ref} data-project-card className={`${CARD_BASE} ${position} border border-black`}>
      <ProjectCardContent project={project} />
    </article>
  );
}

/** Last card: same layout and size, blurred and without a border, with a short text and a button on top.
 *  The blurred picture behind it is the last of the shown CMS projects. */
function CtaCard({ project }: { project: HomeProjectCard }) {
  const { description, button } = HOME_PROJECTS_CTA;
  const { ref, position } = useStickyWhenItFits<HTMLElement>();

  return (
    // overflow-hidden here only trims the blurred picture, the text on top always fits
    <article ref={ref} data-project-card className={`${CARD_BASE} ${position} overflow-hidden`}>
      <div aria-hidden="true" inert className="flex flex-1 scale-[1.02] flex-col blur-[clamp(6px,0.7vw,12px)] select-none lg:col-start-1 lg:row-start-1">
        <ProjectCardContent project={project} showReadMore={false} />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[clamp(16px,2vw,32px)] bg-black/25 px-[clamp(20px,4vw,48px)] text-center">
        <Typography as="p" variant="body-2" className="max-w-[32em] font-45-light text-white tracking-[1.1]">
          {description}
        </Typography>

        <Typography
          as={Link}
          variant="body"
          href={button.href}
          className="group inline-flex h-[clamp(40px,3.3vw,63px)] items-center gap-[clamp(8px,0.8vw,16px)] bg-white px-[clamp(16px,1.4vw,28px)] font-55-roman text-black transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {button.label}
          <ArrowIcon className="size-[clamp(16px,1.2vw,24px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
        </Typography>
      </div>
    </article>
  );
}

/** Loading / empty state: one calm box where the cards will be, so the page does not jump. */
function ProjectsPlaceholder({ loading }: { loading: boolean }) {
  return (
    <div
      aria-busy={loading}
      className={`flex min-h-[clamp(240px,34vw,500px)] items-center justify-center border border-[#E0E0DD] bg-[#F4F4F2] px-6 text-center ${
        loading ? "motion-safe:animate-pulse" : ""
      }`}
    >
      {!loading && (
        <Typography as="p" variant="body-2" role="status" className="font-45-light text-[#626260]">
          {EMPTY_MESSAGE}
        </Typography>
      )}
    </div>
  );
}

export default function HomeOurProjects() {
  // Projects come only from the CMS: nothing from the constants is shown.
  const { projects, status } = useHomeProjects();

  // At most 5 cards: up to 4 full cards + the last blurred card.
  //  1 project   -> that project as the full card, and the same one blurred
  //  2+ projects -> the last shown project is the blurred card, the ones before it are full cards
  //                 (2 projects: 1 full + 1 blurred, 3: 2 + 1, ... 5 or more: 4 + 1)
  const shown = projects.slice(0, HOME_PROJECTS_VISIBLE + 1);
  const blurredProject = shown[shown.length - 1];
  const fullProjects = shown.length === 1 ? shown : shown.slice(0, -1);

  const stackRef = useRef<HTMLDivElement>(null);
  useEqualCardHeights(stackRef, status === "ready" ? shown.length : 0);

  return (
    <section
      aria-label={HOME_PROJECTS_CONTENT.ariaLabel}
      className={`bg-white ${HOME_PROJECTS_PAD_X} pt-[clamp(48px,7vw,136px)] pb-0 [--projects-nav:0px] [--projects-top:calc(var(--projects-nav)_+_clamp(16px,2vw,32px))]`}
    >
      {/* Heading: animated by PageTransition (label from the left, heading from the right) */}
      <div className="mb-[clamp(24px,3.5vw,64px)] flex flex-col gap-[clamp(12px,2vw,24px)] md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-[clamp(8px,0.6vw,12px)] max-sm:justify-center">
          <span aria-hidden="true" className="block size-[clamp(8px,0.6vw,12px)] bg-[#6B1720]" />
          <Typography as="p" variant="body" className="font-55-roman text-black uppercase tracking-[0.2em]">
            {HOME_PROJECTS_CONTENT.label}
          </Typography>
        </div>

        <Typography as="h2" variant="heading-1" className="font-55-roman text-black uppercase max-sm:text-center">
          {HOME_PROJECTS_CONTENT.heading}
        </Typography>
      </div>

      {/* Card stack: data-no-anim keeps PageTransition away, so the sticky cards stay untouched */}
      <div ref={stackRef} data-no-anim className="flex flex-col gap-[clamp(24px,4vw,64px)]">
        {status === "loading" ? (
          <ProjectsPlaceholder loading />
        ) : projects.length === 0 ? (
          <ProjectsPlaceholder loading={false} />
        ) : (
          <>
            {fullProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
            <CtaCard project={blurredProject} />
          </>
        )}
      </div>
    </section>
  );
}