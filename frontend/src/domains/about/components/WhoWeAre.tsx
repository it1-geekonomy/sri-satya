import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { WHO_WE_ARE } from "../data";

/** Figma: About us → "Who we are" (Frame 199). */
export function WhoWeAre() {
  const { eyebrow, title, paragraphs, collage } = WHO_WE_ARE;

  return (
    <section aria-labelledby="who-we-are-title" className="bg-[#ffffff]">
      <Container className="grid items-center gap-8 md:gap-12 py-8 md:py-14 lg:py-20 2xl:py-29 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-5 md:gap-7 lg:gap-10 2xl:gap-12">
          <SectionEyebrow className="justify-center md:justify-start">{eyebrow}</SectionEyebrow>

          <div className="flex flex-col gap-5">
            <Typography
              id="who-we-are-title"
              variant="heading-5"
              as="h2"
              className="text-center md:text-left 2xl:pr-37 font-55-roman leading-[1.5] capitalize text-wrap text-[#000000]"
            >
              {title}
            </Typography>

            <div className="flex flex-col gap-5 2xl:gap-7">
              {paragraphs.map((text) => (
                <Typography
                  key={text}
                  variant="body-5"
                  className="font-45-light capitalize text-[#2c2c2c]"
                >
                  {text}
                </Typography>
              ))}
            </div>
          </div>
        </div>

        {/* One photo split into three panels; centre panel is taller. Figma widths 222 / 270 / 222 → columns 1 : 1.2 : 1. */}
        {/* Below 1024px the collage is on its own row: side padding keeps it from getting too big (no max-width rule). */}
        <div className="grid grid-cols-[1fr_1.2fr_1fr] items-center gap-2 px-6 sm:px-20 md:px-32 lg:gap-3 lg:px-0 2xl:pl-17">
          <Image
            src={collage.left.src}
            width={collage.left.width}
            height={collage.left.height}
            alt=""
            sizes="(min-width: 1024px) 12vw, 30vw"
            className="h-auto w-full"
          />
          <Image
            src={collage.center.src}
            width={collage.center.width}
            height={collage.center.height}
            alt={collage.alt}
            sizes="(min-width: 1024px) 15vw, 37vw"
            className="h-auto w-full"
          />
          <Image
            src={collage.right.src}
            width={collage.right.width}
            height={collage.right.height}
            alt=""
            sizes="(min-width: 1024px) 12vw, 30vw"
            className="h-auto w-full"
          />
        </div>
      </Container>
    </section>
  );
}
