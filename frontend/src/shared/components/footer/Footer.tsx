import type { ReactNode } from "react";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  COMPANY_NAME,
  CONTACT,
  FOOTER_DESCRIPTION,
  FOOTER_LOGO,
  LEGAL_LINKS,
  QUICK_LINKS,
  RULER,
  SERVICE_LINKS,
  SOCIALS,
  type FooterLink,
} from "@/shared/constants/footer";

/* ─────────────────────────── Building blocks ─────────────────────────── */

type FooterColumnProps = {
  title: string;
  children: ReactNode;
  className?: string;
};

function FooterColumn({ title, children, className = "" }: FooterColumnProps) {
  return (
    <div className={`text-left ${className}`}>
      {/* Column heading — Helvetica Neue LT Std 55 Roman */}
      <Typography as="h3" variant="body-2" className="mb-6 inline-block font-55-roman! text-white uppercase">
        {title}
        <span aria-hidden="true" className="mt-1 block h-0.5 bg-[linear-gradient(to_right,#D12D3F,#6B1720)]" />
      </Typography>
      {children}
    </div>
  );
}

function LinkList({ label, links }: { label: string; links: readonly FooterLink[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-col gap-3.5">
        {links.map(({ label: text, href }) => (
          <li key={href}>
            {/* Links — Helvetica Neue LT Std 45 Light */}
            <Typography as={Link} href={href} variant="body-2" className="font-45-light! text-[#BFBFBF] transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]">
              {text}
            </Typography>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** TODO: remove this override to use the real URLs from SOCIALS once they're ready. */
const SOCIAL_PLACEHOLDER_HREF = "/";

function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex items-center justify-center gap-3 lg:justify-start ${className}`}>
      {SOCIALS.map(({ label, icon }) => (
        <li key={label}>
          <a
            href={SOCIAL_PLACEHOLDER_HREF}
            aria-label={label}
            className="flex size-[clamp(40px,2.45vw,48px)] items-center justify-center rounded-full bg-[#6B1720] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]"
          >
            <Image src={icon} alt="" width={24} height={24} className="size-1/2" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Decorative uneven vertical lines, tiled across the full width. */
function Ruler() {
  const { height, tile, step, lineWidth, heights } = RULER;

  return (
    <svg aria-hidden="true" className="block h-[72px] w-full">
      <defs>
        <pattern id="footer-ruler" width={tile} height={height} patternUnits="userSpaceOnUse" className="fill-[#2C2C2C]">
          {heights.map((h, i) => (
            <rect key={i} x={i * step} y={height - h} width={lineWidth} height={h} />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#footer-ruler)" />
    </svg>
  );
}

/**
 * Cached so the year is prerendered with the page (reading `new Date()`
 * directly in a component is not allowed with Cache Components) and is
 * refreshed at most once a day.
 */
async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

async function BottomBar() {
  const year = await getCurrentYear();

  return (
    /*
      <640px   : stacked & centered
      640–767px: copyright left + credit right, legal links centered on row 2
      ≥768px   : one row
    */
    /* Bottom bar — Helvetica Neue LT Std 55 Roman (Regular) */
    <Typography
      as="div"
      variant="body"
      className="grid grid-cols-1 gap-2 bg-[#6B1720] py-4 text-center font-55-roman! text-white sm:grid-cols-2 sm:items-center sm:gap-x-4 sm:text-left md:grid-cols-[1fr_auto_1fr] px-[clamp(20px,8.036vw_-_34.3px,120px)]"
    >
      <p className="sm:whitespace-nowrap">
        © {year} {COMPANY_NAME}
      </p>

      <ul className="flex items-center justify-center sm:col-span-2 sm:row-start-2 md:col-span-1 md:row-start-auto">
        {LEGAL_LINKS.map(({ label, href }, i) => (
          <li key={href} className={i > 0 ? "ml-3 border-l border-white pl-3" : ""}>
            <Link href={href} className="hover:underline focus-visible:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <p className="sm:text-right sm:whitespace-nowrap">
        Designed &amp; Developed By{" "}
        <a href="https://thegeekonomy.com/" target="_blank" rel="noopener noreferrer" className="hover:underline focus-visible:underline">
          Geekonomy
        </a>
      </p>
    </Typography>
  );
}

/* ────────────────────────────── Footer ────────────────────────────── */

export default function Footer() {
  return (
    <footer className="bg-[#090204] font-[family-name:var(--ff-helvetica-neue)]">
      <div className="pt-[clamp(64px,7.55vw,145px)] pb-[clamp(56px,4.3vw,82px)] px-[clamp(20px,8.036vw_-_34.3px,120px)]">
        {/*
          < 768px   : 2 cols centered, "Get in Touch" centered on the row below
          768–1023px: 3 cols (brand block centered on its own row above)
          ≥ 1024px  : brand + 3 cols in one row
        */}
        <div className="grid grid-cols-[auto_auto] justify-center gap-x-[clamp(32px,7.589vw_-_45.7px,100px)] gap-y-12 md:grid-cols-3 md:justify-normal lg:grid-cols-[1fr_auto_auto_auto]">
          {/* Brand */}
          <div className="col-span-full text-center lg:col-span-1 lg:text-left">
            <Link href="/" aria-label={`${COMPANY_NAME} – Home`} className="inline-block">
              <Image
                src={FOOTER_LOGO.src}
                alt={FOOTER_LOGO.alt}
                width={FOOTER_LOGO.width}
                height={FOOTER_LOGO.height}
                className="h-auto w-[clamp(220px,22.88vw_-_14.3px,425px)]"
              />
            </Link>
            {/* Description — Helvetica Neue LT Std 45 Light */}
            <Typography variant="body-2" className="mx-auto mt-[clamp(32px,2.6vw,50px)] max-w-[24em] lg:mx-0 font-45-light! text-[#BFBFBF]">
              {FOOTER_DESCRIPTION}
            </Typography>
            <SocialLinks className="mt-7" />
          </div>

          <FooterColumn title="Quick Links">
            <LinkList label="Quick links" links={QUICK_LINKS} />
          </FooterColumn>

          <FooterColumn title="Our Services">
            <LinkList label="Our services" links={SERVICE_LINKS} />
          </FooterColumn>

          <FooterColumn
            title="Get in Touch"
            className="col-span-2 justify-self-center md:col-span-1 md:justify-self-stretch"
          >
            {/* Address — Helvetica Neue LT Std 45 Light */}
            <Typography as="address" variant="body-2" className="flex max-w-[420px] flex-col gap-2 not-italic lg:max-w-[clamp(260px,17.857vw_+_77.1px,420px)] font-45-light! text-[#BFBFBF]">
              <p>{CONTACT.address}</p>
              <a href={CONTACT.phone.href} className="transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]">
                {CONTACT.phone.label}
              </a>
              <a href={CONTACT.email.href} className="break-all transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]">
                {CONTACT.email.label}
              </a>
            </Typography>
          </FooterColumn>
        </div>
      </div>

      <Ruler />
      <BottomBar />
    </footer>
  );
}