import Image, { getImageProps } from "next/image";
import { Typography } from "@/lib/Typography";

type PageBannerProps = {
  /** Banner photo (Figma frame is 1920 × 646). Export it from Figma with its overlay included — no extra darkening is added here. */
  image: string;
  /** Optional separate photo for phones (below 640px). Leave out to use `image` everywhere. */
  mobileImage?: string;
  /** Text in the middle of the banner, shown exactly as passed. Leave out for an image-only banner (e.g. project inner page). */
  title?: string;
  /** Describe the photo only when it matters; default is decorative. */
  alt?: string;
  /**
   * Which part of the photo stays visible when it is cropped. Default `bottom` (page banners).
   * `top` for CMS photos (e.g. blog details), so faces / helmets stay in view even if the upload has the wrong size.
   */
  focus?: "top" | "bottom";
  /** Optional Tailwind class override for the banner image (e.g. `"object-top"`). */
  imageClassName?: string;
  /** Optional height/aspect classes for the banner container. */
  className?: string;
};

const FOCUS_CLASSES = { top: "object-top", bottom: "object-bottom" } as const;
const imageClasses = (focus: keyof typeof FOCUS_CLASSES, imageClassName?: string) =>
  `-z-10 object-cover ${imageClassName ?? FOCUS_CLASSES[focus]}`;

/**
 * Figma: page banner (Component 9). Full-width photo, optional white title in the middle.
 * The banner sits below the navbar, so it shows the lower part of the Figma photo (the top is under the navbar in Figma).
 */
export function PageBanner({
  image,
  mobileImage,
  title,
  alt = "",
  focus = "bottom",
  imageClassName,
  className = "h-56 sm:h-80 lg:h-110 2xl:h-138",
}: PageBannerProps) {
  const imgClass = imageClasses(focus, imageClassName);

  return (
    <section className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}>
      {mobileImage ? (
        <BannerPicture image={image} mobileImage={mobileImage} alt={alt} className={imgClass} />
      ) : (
        <Image src={image} alt={alt} fill preload sizes="100vw" className={imgClass} />
      )}

      {title && (
        <Typography variant="display-2" as="h1" className="px-5 text-center font-45-light text-[#ffffff]">
          {title}
        </Typography>
      )}
    </section>
  );
}

/**
 * Different photo for phones and for bigger screens (Next.js "art direction" pattern).
 * The browser downloads only the one that matches the screen; both are still optimised by Next.js.
 */
function BannerPicture({
  image,
  mobileImage,
  alt,
  className,
}: {
  image: string;
  mobileImage: string;
  alt: string;
  className: string;
}) {
  const common = { alt, fill: true, sizes: "100vw" } as const;
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src: image });
  const {
    props: { srcSet: mobileSrcSet, ...imgProps },
  } = getImageProps({ ...common, src: mobileImage });

  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={desktopSrcSet} />
      <source media="(max-width: 639px)" srcSet={mobileSrcSet} />
      <img {...imgProps} alt={alt} fetchPriority="high" loading="eager" className={className} />
    </picture>
  );
}
