"use client";

import { useId, useState, type PointerEvent } from "react";
import Image from "next/image";
import { Typography } from "@/lib/Typography";
import {
  HOME_PROCESS_CONTENT,
  HOME_PROCESS_PAD_X,
  HOME_PROCESS_STEPS,
  type HomeProcessStep,
} from "@/domains/home/constants/ourprocess";

/* ───────────────────────────── Icons ───────────────────────────── */

/** "+" that turns into "−": the vertical bar shrinks away when the item is open. */
function PlusMinusIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12h14" />
      <path
        d="M12 5v14"
        className={`origin-center transition-transform duration-300 [transform-box:fill-box] motion-reduce:transition-none ${
          open ? "scale-y-0" : "scale-y-100"
        }`}
      />
    </svg>
  );
}

/* ───────────────────────────── Process item ───────────────────────────── */

type ProcessItemProps = {
  step: HomeProcessStep;
  open: boolean;
  onHover: () => void;
  onSelect: () => void;
};

function ProcessItem({ step, open, onHover, onSelect }: ProcessItemProps) {
  const panelId = useId();

  // Mouse hover previews the item; click, tap or Enter selects it so it stays open after the mouse leaves.
  const handlePointerEnter = (event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType === "mouse") onHover();
  };

  return (
    <li onPointerEnter={handlePointerEnter}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onSelect}
          className="flex w-full items-center py-[clamp(10px,2.1vw,41px)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {/* Dot hangs in the left gutter; bright when active, dull otherwise */}
          <span
            aria-hidden="true"
            className="-ml-[var(--process-gutter)] flex w-[var(--process-gutter)] shrink-0 items-center"
          >
            <span
              className={`block size-[clamp(4px,0.35vw,8px)] bg-white transition-opacity duration-300 motion-reduce:transition-none ${
                open ? "opacity-100" : "opacity-30"
              }`}
            />
          </span>

          <Typography as="span" variant="heading-5" className="flex-1 font-55-roman text-white uppercase">
            {step.title}
          </Typography>

          <PlusMinusIcon open={open} className="ml-[clamp(12px,1.5vw,24px)] size-[clamp(16px,1.2vw,22px)] shrink-0 text-white" />
        </button>
      </h3>

      {/* Description: height animates with a grid-rows transition, no measuring needed */}
      <div
        id={panelId}
        role="region"
        aria-label={step.title}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-500 ease-in-out motion-reduce:transition-none ${
          open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <Typography
            as="p"
            variant="body-2"
            className="w-[88%] pb-[clamp(10px,2.1vw,41px)] font-45-light text-[#D9D9D9] lg:w-[68%]"
          >
            {step.description}
          </Typography>
        </div>
      </div>
    </li>
  );
}

/* ───────────────────────────── Section ───────────────────────────── */

export default function HomeProcess() {
  // `selectedId` is the step the user picked (first one by default); `hoverId` is a temporary preview while the mouse is over a step.
  const [selectedId, setSelectedId] = useState(HOME_PROCESS_STEPS[0].id);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const openId = hoverId ?? selectedId;

  const handleStepsPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setHoverId(null);
  };

  return (
    <section
      aria-label="Our process"
      className={`${HOME_PROCESS_PAD_X} bg-black py-[clamp(24px,3.9vw,74px)] text-white [--process-gutter:clamp(14px,2.4vw,47px)]`}
    >
      {/*
        Framed block with light 0.7px lines (white at 30%).
        < 1024px : smaller centred image on top, steps below (partition line becomes horizontal)
        ≥ 1024px : image left, steps right, vertical partition line between them
      */}
      <div className="grid border-[0.7px] border-white/30 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1fr)]">
        {/* Image — stays centred in its cell if the steps column is taller */}
        <div className="flex items-center justify-center border-b-[0.7px] border-white/30 p-[clamp(16px,4.7vw,90px)] lg:border-r-[0.7px] lg:border-b-0">
          <div className="relative aspect-[229/210] w-[clamp(200px,55vw,400px)] overflow-hidden lg:w-full">
            <Image
              src={HOME_PROCESS_CONTENT.image.src}
              alt={HOME_PROCESS_CONTENT.image.alt}
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Steps */}
        <div onPointerLeave={handleStepsPointerLeave} className="flex flex-col py-[clamp(20px,4.4vw,85px)] pr-[clamp(16px,2.5vw,48px)] pl-[clamp(28px,5vw,96px)] lg:pb-[clamp(12px,1.9vw,36px)]">
          <div className="mb-[clamp(0px,0.7vw,13px)] flex items-center gap-[clamp(8px,0.6vw,12px)] max-sm:justify-center">
            <span aria-hidden="true" className="block size-[clamp(8px,0.6vw,12px)] bg-[#6B1720]" />
            <Typography
              as="p"
              variant="body"
              className="font-45-light text-white uppercase tracking-[5]"
            >
              {HOME_PROCESS_CONTENT.label}
            </Typography>
          </div>

          <ul>
            {HOME_PROCESS_STEPS.map((step) => (
              <ProcessItem
                key={step.id}
                step={step}
                open={openId === step.id}
                onHover={() => setHoverId(step.id)}
                onSelect={() => setSelectedId(step.id)}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}