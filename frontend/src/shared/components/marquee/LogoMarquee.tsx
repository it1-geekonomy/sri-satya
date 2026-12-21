import Image from "next/image";
import { cn } from "@/lib/cn";
import { Marquee } from "./Marquee";

export type MarqueeLogo = {
  /** Unique id (e.g. from the CMS). Falls back to `name` as the list key. */
  readonly id?: string;
  /** Company name — used as the image alt text. */
  readonly name: string;
  readonly src: string;
  /** Original image size (for next/image). */
  readonly width: number;
  readonly height: number;
  /** Optional Tailwind height inside the row, e.g. "h-5/6" (default: full row height). */
  readonly className?: string;
};

type LogoMarqueeProps = {
  logos: readonly MarqueeLogo[];
  /** Seconds for one full loop. Bigger = slower. */
  duration?: number;
  className?: string;
};

/**
 * Ready-made moving logo strip: scrolls by itself, drag with mouse / swipe with finger, pauses on hover.
 * Usage: <LogoMarquee logos={logos} />
 * With "reduce motion" on, the logos stop and wrap into centred rows.
 */
export function LogoMarquee({ logos, duration = 35, className }: LogoMarqueeProps) {
  return (
    <Marquee duration={duration} className={className}>
      <ul className="flex motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-6">
        {logos.map((logo) => (
          <li key={logo.id ?? logo.name} className="flex h-14 lg:h-20 2xl:h-26 shrink-0 items-center px-6 lg:px-12 2xl:px-18">
            <Image
              src={logo.src}
              alt={logo.name}
              width={logo.width}
              height={logo.height}
              className={cn("w-auto", logo.className ?? "h-full")}
            />
          </li>
        ))}
      </ul>
    </Marquee>
  );
}
