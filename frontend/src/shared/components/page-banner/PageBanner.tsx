import Image from "next/image";
import { Typography } from "@/lib/Typography";

type PageBannerProps = {
  /** Banner photo (Figma frame is 1920 × 646). Export it from Figma with its overlay included — no extra darkening is added here. */
  image: string;
  /** Text in the middle of the banner, shown exactly as passed. Leave out for an image-only banner (e.g. project inner page). */
  title?: string;
  /** Describe the photo only when it matters; default is decorative. */
  alt?: string;
};

/**
 * Figma: page banner (Component 9). Full-width photo, optional white title in the middle.
 * The banner sits below the navbar, so it shows the lower part of the Figma photo (the top is under the navbar in Figma).
 */
export function PageBanner({ image, title, alt = "" }: PageBannerProps) {
  return (
    <section className="relative isolate flex h-56 items-center justify-center overflow-hidden sm:h-80 lg:h-110 2xl:h-138">
      <Image src={image} alt={alt} fill priority sizes="100vw" className="-z-10 object-cover object-bottom" />

      {title && (
        <Typography variant="display-2" as="h1" className="px-5 text-center font-45-light text-[#ffffff]">
          {title}
        </Typography>
      )}
    </section>
  );
}
