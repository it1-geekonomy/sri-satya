"use client";

import { useId, useState, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  HOME_SERVICES_CONTENT,
  HOME_SERVICES_LIST,
  HOME_SERVICES_PAD_X,
  type HomeService,
} from "@/domains/home/constants/ourservices";
import { getServicesDropdown } from "@/domains/services/api";
import { useApiData } from "@/lib/useApiData";
import { resolveServiceHref } from "@/lib/api/serviceSlugs";

/* ───────────────────────────── Icons ───────────────────────────── */

type IconProps = { className?: string };

function ArrowIcon({ className }: IconProps) {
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

/* ───────────────────────────── Reveal ───────────────────────────── */

const REVEAL_STEP_MS = 80;

type RevealProps = { open: boolean; step: number; className?: string; children: ReactNode };

/** Fades and lifts its content in when the row opens; `step` staggers the items. */
function Reveal({ open, step, className = "", children }: RevealProps) {
  return (
    <div
      style={{ transitionDelay: open ? `${100 + step * REVEAL_STEP_MS}ms` : "0ms" }}
      className={`transition-[opacity,transform,translate] duration-500 ease-out motion-reduce:transition-none ${
        open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* ───────────────────────────── Service row ───────────────────────────── */

type ServiceRowProps = {
  service: HomeService;
  /** Link of the "Discover More" button: /services/<slug created in the CMS> */
  href: string;
  number: string;
  open: boolean;
  onOpen: () => void;
  onToggle: () => void;
};

function ServiceRow({ service, href, number, open, onOpen, onToggle }: ServiceRowProps) {
  const panelId = useId();

  // Hover opens the row for mouse users only; touch and keyboard use the button (click / Enter).
  const handlePointerEnter = (event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType === "mouse") onOpen();
  };

  return (
    <li
      onPointerEnter={handlePointerEnter}
      className="py-[clamp(20px,2.4vw,46px)] [&:not(:first-child)]:border-t [&:not(:first-child)]:border-black/15"
    >
      {/*
        Header: number · title · short summary · arrow
        < 1024px  : number | title | arrow, summary on its own line below the title
        1024–1279 : number | title | summary | arrow (summary column a little wider)
        ≥ 1280px  : same grid as before (title limited to ~74% of its column so it wraps like the design);
                    the summary grows leftward into the empty space (xl:-ml-[8vw]) so it needs fewer lines
      */}
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="grid w-full grid-cols-[var(--service-num-col)_minmax(0,1fr)_auto] items-start gap-y-[clamp(8px,1vw,16px)] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black lg:grid-cols-[var(--service-num-col)_minmax(0,1fr)_minmax(0,0.55fr)_auto] lg:gap-x-[var(--service-col-gap)] xl:grid-cols-[var(--service-num-col)_minmax(0,1fr)_minmax(0,0.42fr)_auto]"
        >
          <Typography
            as="span"
            variant="body-2"
            className="col-start-1 row-start-1 mt-[clamp(2px,0.4vw,8px)] font-45-light text-gray-400"
          >
            {number}
          </Typography>

          <Typography
            as="span"
            variant="heading-3"
            className="col-start-2 row-start-1 font-55-roman text-black uppercase xl:w-[74%]"
          >
            {service.title}
          </Typography>

          <Typography
            as="span"
            variant="body-2"
            className={`col-span-2 col-start-2 row-start-2 font-45-light text-black transition-opacity duration-300 motion-reduce:transition-none lg:col-span-1 lg:col-start-3 lg:row-start-1 xl:-ml-[8vw] ${
              open ? "opacity-0 max-lg:hidden" : "opacity-100"
            }`}
          >
            {service.summary}
          </Typography>

          <ArrowIcon
            className={`col-start-3 row-start-1 size-[clamp(28px,3.2vw,61px)] self-start text-black transition-transform duration-500 motion-reduce:transition-none lg:col-start-4 lg:self-end ${
              open ? "rotate-90" : "rotate-0"
            }`}
          />
        </button>
      </h3>

      {/* Details: collapses with a grid-rows transition, so the height animates without measuring */}
      <div
        id={panelId}
        role="region"
        aria-label={service.title}
        className={`grid transition-[grid-template-rows,visibility] duration-500 ease-in-out motion-reduce:transition-none ${
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          {/*
            < 768px   : labels side by side straight below the heading, two images side by side,
                        then the description, then the button centred
            768–1023px: labels | image | image | description + button (images a little larger)
            ≥ 1024px  : same row, equal columns
          */}
          <div className="ml-[var(--service-num-col)] grid grid-cols-2 lg:ml-[calc(var(--service-num-col)+var(--service-col-gap))] gap-x-[clamp(12px,2vw,40px)] gap-y-[clamp(12px,2.5vw,32px)] pt-[clamp(16px,3vw,32px)] md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,1.35fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)] lg:pt-[clamp(20px,3.5vw,68px)]">
            <Reveal open={open} step={0} className="col-span-2 md:col-span-1">
              <ul className="flex flex-wrap gap-[clamp(8px,0.9vw,18px)] md:w-fit md:flex-col md:items-stretch">
                {service.tags.map((tag) => (
                  <Typography
                    key={tag}
                    as="li"
                    variant="body-4"
                    className="bg-black/[0.08] px-[clamp(12px,1.1vw,21px)] py-[clamp(10px,0.9vw,16px)] font-55-roman text-black uppercase"
                  >
                    {tag}
                  </Typography>
                ))}
              </ul>
            </Reveal>

            {service.images.map((image, i) => (
              <Reveal
                key={image.src}
                open={open}
                step={i + 1}
                className="relative aspect-[336/242] overflow-hidden"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 768px) 20vw, 50vw"
                  className="object-cover"
                />
              </Reveal>
            ))}

            <Reveal
              open={open}
              step={3}
              className="col-span-2 flex flex-col justify-between gap-[clamp(16px,2vw,32px)] md:col-span-1"
            >
              <Typography as="p" variant="body-2" className="font-45-light text-[#000000]">
                {service.description}
              </Typography>

              <Typography
                as={Link}
                variant="body-4"
                href={href}
                className="group inline-flex h-[clamp(44px,3.4vw,65px)] w-fit items-stretch self-center bg-[#474747] font-55-roman text-white uppercase transition-colors duration-200 hover:bg-[#3a3a3a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black md:self-start"
              >
                <span className="flex items-center px-[clamp(16px,1.6vw,40px)]">{service.cta.label}</span>
                <span className="flex w-[clamp(36px,2.8vw,54px)] shrink-0 items-center justify-center bg-[#6B1720] text-white">
                  <ArrowIcon className="size-[clamp(20px,1.5vw,28px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
                </span>
              </Typography>
            </Reveal>
          </div>
        </div>
      </div>
    </li>
  );
}

/* ───────────────────────────── Section ───────────────────────────── */

export default function HomeServices() {
  const [activeId, setActiveId] = useState<string | null>(null);

  // Only the slugs come from the CMS; every text and picture below stays as in the constants.
  const cmsServices = useApiData(getServicesDropdown) ?? [];

  const handleListPointerLeave = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType === "mouse") setActiveId(null);
  };

  return (
    <section
      aria-label="Our services"
      className={`${HOME_SERVICES_PAD_X} bg-white py-[clamp(40px,4.5vw,88px)] text-black [--service-col-gap:clamp(16px,3vw,56px)] [--service-num-col:clamp(40px,4.4vw,74px)]`}
    >
      <div className="grid gap-[clamp(16px,2vw,32px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] 2xl:grid-cols-2">
        <div className="flex items-center gap-[clamp(8px,0.6vw,12px)] max-sm:justify-center lg:self-start">
          <span aria-hidden="true" className="block size-[clamp(8px,0.6vw,12px)] bg-[#6B1720]" />
          <Typography as="p" variant="body" className="font-55-roman text-black uppercase tracking-[4]">
            {HOME_SERVICES_CONTENT.label}
          </Typography>
        </div>

        <div>
          <Typography as="h2" variant="heading-1" className="font-55-roman text-black uppercase max-sm:text-center">
            {HOME_SERVICES_CONTENT.headingLines.map((line) => (
              <span key={line} className="block leading-[1.4]">
                {line}
              </span>
            ))}
          </Typography>

          {/* Left-aligned at every breakpoint (no max-sm:text-center) */}
          <Typography as="p" variant="body-2" className="mt-[clamp(12px,1.5vw,30px)] font-45-light text-gray-400">
            {HOME_SERVICES_CONTENT.description}
          </Typography>
        </div>
      </div>

      {/* Services list */}
      <ul onPointerLeave={handleListPointerLeave} className="mt-[clamp(32px,6vw,115px)]">
        {HOME_SERVICES_LIST.map((service, index) => (
          <ServiceRow
            key={service.id}
            service={service}
            href={resolveServiceHref(
              cmsServices,
              { id: service.id, title: service.title, fallbackHref: service.cta.href },
              index,
            )}
            number={String(index + 1).padStart(2, "0")}
            open={activeId === service.id}
            onOpen={() => setActiveId(service.id)}
            onToggle={() => setActiveId((current) => (current === service.id ? null : service.id))}
          />
        ))}
      </ul>
    </section>
  );
}