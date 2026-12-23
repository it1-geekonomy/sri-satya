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
  SOCIALS,
} from "@/shared/constants/footer";
import { FooterServiceLinks, LinkList } from "./FooterServiceLinks";


// Same location as the map in MapSection.tsx
const MAP_ADDRESS =
  "Sri Satya Constructions, 1st Floor, Sridevi Properties, 372, Major Akshay Girish Kumar Rd, Yelahanka Satellite Town, Yelahanka New Town, Bengaluru, Karnataka 560064";

const MAP = {
  title: "Sri Satya Constructions location",
  src: `https://www.google.com/maps?q=${encodeURIComponent(MAP_ADDRESS)}&output=embed`,
} as const;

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

function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex items-center justify-center gap-3 lg:justify-start ${className}`}>
      {SOCIALS.map(({ label, href, icon }) => {
        const isExternal = href.startsWith("http");

        return (
          <li key={label}>
            <a
              href={href}
              aria-label={label}
              {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
              className="flex size-[clamp(40px,2.45vw,48px)] items-center justify-center rounded-full bg-[#6B1720] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]"
            >
              <Image src={icon} alt="" width={24} height={24} className="size-1/2" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

const RULER_WAVE_DURATION_S = 1.2; // one full up/down cycle
const RULER_WAVE_STAGGER_S = 0.1; // delay between neighbouring bars
const RULER_MAX_SCALE = 1.35; // highest point: 135% of the bar's own height (capped to the ruler height)
const RULER_MAX_WIDTH_PX = 3840; // widest screen the ruler is drawn for (extra is clipped)
const RULER_BAR_COLOR = "#2C2C2C";

const RULER_CSS = `
@keyframes footer-ruler-wave {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(var(--peak)); }
}
.footer-ruler-bar {
  transform-origin: bottom;
  will-change: transform;
  animation: footer-ruler-wave ${RULER_WAVE_DURATION_S}s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .footer-ruler-bar { animation: none; }
}
`;

/** Decorative uneven vertical lines, tiled across the full width. Each bar rises from its resting height and settles back. */
function Ruler() {
  const { height, tile, step, lineWidth, heights } = RULER;
  const tileCount = Math.ceil(RULER_MAX_WIDTH_PX / tile);

  return (
    <div aria-hidden="true" className="flex h-[72px] w-full items-end overflow-hidden">
      <style>{RULER_CSS}</style>

      {Array.from({ length: tileCount }, (_, t) => (
        <div key={t} className="relative shrink-0" style={{ width: tile, height }}>
          {heights.map((h, i) => {
            const delay = -((t * heights.length + i) * RULER_WAVE_STAGGER_S);
            const peak = Math.min(RULER_MAX_SCALE, height / h);

            return (
              <span
                key={i}
                className="footer-ruler-bar absolute bottom-0 block"
                style={
                  {
                    left: i * step,
                    width: lineWidth,
                    height: h,
                    backgroundColor: RULER_BAR_COLOR,
                    animationDelay: `${delay.toFixed(2)}s`,
                    "--peak": peak,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

async function BottomBar() {
  const year = await getCurrentYear();

  return (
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


export default function Footer() {
  return (
    <footer className="bg-[#090204] font-[family-name:var(--ff-helvetica-neue)]">
      <div className="pt-[clamp(64px,7.55vw,145px)] pb-[clamp(56px,4.3vw,82px)] px-[clamp(20px,8.036vw_-_34.3px,120px)] max-lg:pt-6 max-lg:pb-4">
        <div className="grid grid-cols-[auto_auto] justify-center gap-x-[clamp(32px,7.589vw_-_45.7px,100px)] gap-y-12 md:grid-cols-3 md:justify-normal lg:grid-cols-[1fr_auto_auto_auto] lg:max-xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)_minmax(0,1.25fr)_minmax(0,1.25fr)] lg:max-xl:gap-x-8">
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
            <Typography variant="body-2" className="mx-auto mt-[clamp(32px,2.6vw,50px)] max-w-[24em] max-lg:mt-3 lg:mx-0 font-45-light! text-[#BFBFBF]">
              {FOOTER_DESCRIPTION}
            </Typography>
            <SocialLinks className="mt-7" />
          </div>

          <FooterColumn title="Quick Links">
            <LinkList label="Quick links" links={QUICK_LINKS} />
          </FooterColumn>

          <FooterColumn title="Our Services">
            <FooterServiceLinks />
          </FooterColumn>

          <FooterColumn
            title="Get in Touch"
            className="col-span-2 justify-self-center md:col-span-1 md:justify-self-stretch"
          >
            {/* Address — Helvetica Neue LT Std 45 Light */}
            <Typography as="address" variant="body-2" className="flex max-w-[420px] flex-col gap-2 not-italic lg:max-w-[clamp(260px,17.857vw_+_77.1px,420px)] lg:max-xl:max-w-none font-45-light! text-[#BFBFBF]">
              <p>{CONTACT.address}</p>
              <a href={CONTACT.phone.href} className="transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]">
                {CONTACT.phone.label}
              </a>
              <a href={CONTACT.email.href} className="break-all transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]">
                {CONTACT.email.label}
              </a>
            </Typography>

            {/* Map — fills the whole column width */}
            <div className="mt-5 w-full max-w-[420px] overflow-hidden lg:max-w-[clamp(260px,17.857vw_+_77.1px,420px)] lg:max-xl:max-w-none">
              <iframe
                title={MAP.title}
                src={MAP.src}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="block border-0"
                style={{ width: "100%", height: 220 }}
              />
            </div>
          </FooterColumn>
        </div>
      </div>
      <Ruler />
      <BottomBar />
    </footer>
  );
}