import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { CTA_BANNER } from "@/shared/constants/cta";

const HEADING_ID = "cta-banner-heading";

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

export default function CtaSection() {
  const { image, label, heading, description, button } = CTA_BANNER;

  return (
    <section
      aria-labelledby={HEADING_ID}
      className="relative isolate flex min-h-[clamp(520px,47.7vw,912px)] items-center justify-center overflow-hidden bg-[#090204] text-white"
    >
      {/* Background: keep the engineer (right side) in frame on narrow screens */}
      <Image
        src={image.src}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover object-[72%_center] md:object-center"
      />

      {/* Fade to the footer colour so the banner merges into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[clamp(96px,16vw,240px)] bg-[linear-gradient(to_bottom,transparent,#090204)]"
      />

      <div className="mx-auto flex w-full max-w-[1920px] flex-col items-center px-[clamp(20px,8.036vw_-_34.3px,120px)] py-[clamp(72px,8vw,140px)] text-center">
        {/* Label — Helvetica Neue LT Std 75 Bold · letter spacing 40% (Figma) */}
        <Typography
          as="p"
          variant="caption-3"
          className="bg-white/[0.13] px-3 py-1.5 font-75-bold! tracking-[0.4em] text-white uppercase backdrop-blur-sm"
        >
          {label}
        </Typography>

        {/* Heading — Helvetica Neue LT Std 55 Roman (400) */}
        <Typography
          as="h2"
          id={HEADING_ID}
          variant="heading-2"
          className="mt-[clamp(16px,1.6vw,30px)] max-w-[18em] font-55-roman! text-balance text-white"
        >
          {heading}
        </Typography>

        {/* Description — Helvetica Neue LT Std 55 Roman · letter spacing 4% (Figma) */}
        <Typography
          as="p"
          variant="body-3"
          className="mt-[clamp(12px,1.1vw,20px)] max-w-[30em] font-55-roman font-light tracking-[0.04em] text-white"
        >
          {description}
        </Typography>

        {/* Button — Helvetica Neue LT Std 55 Roman (400) */}
        <Typography
          as={Link}
          variant="body"
          href={button.href}
          className="group mt-[clamp(28px,2.4vw,44px)] inline-flex h-11 items-center gap-3 bg-white px-5 font-55-roman! text-black uppercase transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:h-12 sm:px-6 lg:h-14"
        >
          {button.label}
          <ArrowIcon className="size-5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none lg:size-6" />
        </Typography>
      </div>
    </section>
  );
}