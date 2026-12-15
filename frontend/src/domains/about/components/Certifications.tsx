import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { CERTIFICATIONS } from "../data";

/** Figma: About us → "Certifications" (Frame 185). Cards 508×294, gap 22.6. */
export function Certifications() {
  const { eyebrow, title, text, items } = CERTIFICATIONS;

  return (
    <section aria-labelledby="certifications-title" className="bg-[#ffffff]">
      <Container className="grid gap-6 md:gap-10 pt-8 md:pt-14 lg:pt-24 2xl:pt-36 pb-10 md:pb-16 lg:pb-28 2xl:pb-39 xl:grid-cols-3 xl:items-center xl:gap-16 2xl:gap-24">
        <div>
          <SectionEyebrow textCase="uppercase" className="justify-center md:justify-start">{eyebrow}</SectionEyebrow>
          <Typography
            id="certifications-title"
            variant="heading-1"
            as="h2"
            className="mt-5 lg:mt-8 2xl:mt-11 text-center md:text-left font-55-roman capitalize text-[#000000]"
          >
            {title}
          </Typography>
          <Typography
            variant="body-2"
            className="mt-4 lg:mt-8 2xl:mt-14 font-55-roman lowercase text-[#242424]"
          >
            {text}
          </Typography>
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 xl:col-span-2">
          {items.map((item) => (
            <li key={item.src}>
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 1280px) 27vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full rounded-2xl"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
