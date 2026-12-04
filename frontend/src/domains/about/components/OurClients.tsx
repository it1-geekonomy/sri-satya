import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { CLIENTS } from "../data";

const ROW_HEIGHT_PX = 103; // Figma logo row height at 1920

/** Figma: About us → "Our clients" (Frame 214). Logos scroll continuously; pauses on hover. */
export function OurClients() {
  const { title, logos } = CLIENTS;
  // Two identical sets → translate -50% loops seamlessly.
  const strip = [...logos, ...logos];

  return (
    <section aria-labelledby="clients-title" className="bg-white pt-14 lg:pt-24 2xl:pt-35.25">
      <Typography
        id="clients-title"
        variant="heading-1"
        as="h2"
        className="px-5 text-center font-55-roman uppercase text-black"
      >
        {title}
      </Typography>

      {/* Infinite logo strip: pauses on hover; with "reduce motion" on, it stops and wraps. */}
      <div className="group mt-8 lg:mt-16 2xl:mt-25.25 overflow-hidden">
        <ul className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-6">
          {strip.map((logo, index) => {
            const isDuplicate = index >= logos.length;
            return (
              <li
                key={`${logo.name}-${index}`}
                aria-hidden={isDuplicate || undefined}
                className={cn(
                  "flex h-14 lg:h-20 2xl:h-25.75 shrink-0 items-center px-6 lg:px-12 2xl:px-18",
                  isDuplicate && "motion-reduce:hidden",
                )}
              >
                <Image
                  src={logo.src}
                  alt={isDuplicate ? "" : logo.name}
                  width={logo.width}
                  height={logo.height}
                  className="w-auto"
                  style={{ height: `${(logo.height / ROW_HEIGHT_PX) * 100}%` }}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
