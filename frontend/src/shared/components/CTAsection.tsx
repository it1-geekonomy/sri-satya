import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { CTA_BANNER } from "@/shared/constants/cta";

const HEADING_ID = "cta-banner-heading";

/** Background used below 640px (sm). From 640px up, CTA_BANNER.image is used. */
const CTA_MOBILE_IMAGE_SRC =
  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797828127290-rq8bp-rectangle-39.webp";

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
      className="relative isolate flex min-h-[380px] items-center sm:min-h-[clamp(520px,47.7vw,912px)] justify-center overflow-hidden bg-[#090204] text-white"
    >
      {/* Background (< 640px): dedicated mobile image, already framed with the engineer in view */}
      <Image
        src={CTA_MOBILE_IMAGE_SRC}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover object-center sm:hidden"
      />

      {/* Background (≥ 640px): keep the engineer (right side) in frame on narrower screens */}
      <Image
        src={image.src}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 hidden object-cover object-[72%_center] sm:block md:object-center"
      />

      {/* Fade to the footer colour so the banner merges into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[clamp(96px,16vw,240px)] bg-[linear-gradient(to_bottom,transparent,#090204)]"
      />

      <div className="mx-auto flex w-full max-w-[1920px] flex-col items-center px-[clamp(20px,8.036vw_-_34.3px,120px)] py-12 text-center sm:py-[clamp(72px,8vw,140px)]">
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