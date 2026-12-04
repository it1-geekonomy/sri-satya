import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { WHO_WE_ARE } from "../data";

/** Figma: About us → "Who we are" (Frame 199). */
export function WhoWeAre() {
  const { eyebrow, title, paragraphs, collage } = WHO_WE_ARE;

  return (
    <section aria-labelledby="who-we-are-title" className="bg-white">
      <Container className="grid items-center gap-12 py-14 lg:py-20 2xl:py-28.75 lg:grid-cols-[minmax(0,725px)_minmax(0,740px)] lg:justify-between lg:gap-16">
        <div className="flex flex-col gap-7 lg:gap-10 2xl:gap-12">
          <SectionEyebrow>{eyebrow}</SectionEyebrow>

          <div className="flex flex-col gap-5">
            <Typography
              id="who-we-are-title"
              variant="heading-5"
              as="h2"
              className="max-w-[658px] font-55-roman leading-[1.5] capitalize text-wrap text-black"
            >
              {title}
            </Typography>

            <div className="flex flex-col gap-[1.5em]">
              {paragraphs.map((text) => (
                <Typography
                  key={text}
                  variant="body-3"
                  className="font-45-light tracking-[0.04em] capitalize text-[#2c2c2c]"
                >
                  {text}
                </Typography>
              ))}
            </div>
          </div>
        </div>

        {/* One photo split into three panels; centre panel is taller. Widths/gaps = Figma 222 / 270 / 222, gap 13 (of 740). */}
        <div className="mx-auto flex w-full max-w-[740px] items-center gap-[1.757%]">
          <Image
            src={collage.left.src}
            width={collage.left.width}
            height={collage.left.height}
            alt=""
            sizes="(min-width: 1024px) 12vw, 30vw"
            className="h-auto w-[30%]"
          />
          <Image
            src={collage.center.src}
            width={collage.center.width}
            height={collage.center.height}
            alt={collage.alt}
            sizes="(min-width: 1024px) 15vw, 37vw"
            className="h-auto w-[36.486%]"
          />
          <Image
            src={collage.right.src}
            width={collage.right.width}
            height={collage.right.height}
            alt=""
            sizes="(min-width: 1024px) 12vw, 30vw"
            className="h-auto w-[30%]"
          />
        </div>
      </Container>
    </section>
  );
}
