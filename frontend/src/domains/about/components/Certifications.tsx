import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { CERTIFICATIONS } from "../data";

/** Figma: About us → "Certifications" (Frame 185). Cards 508×294, gap 22.6. */
export function Certifications() {
  const { eyebrow, title, text, items } = CERTIFICATIONS;

  return (
    <section aria-labelledby="certifications-title" className="bg-white">
      <Container className="grid gap-10 pt-14 lg:pt-24 2xl:pt-36 pb-16 lg:pb-28 2xl:pb-39.25 xl:grid-cols-[minmax(0,532px)_minmax(0,1040px)] xl:items-center xl:justify-between xl:gap-16 2xl:gap-24">
        <div>
          <SectionEyebrow textCase="uppercase">{eyebrow}</SectionEyebrow>
          <Typography
            id="certifications-title"
            variant="heading-1"
            as="h2"
            className="mt-5 lg:mt-8 2xl:mt-10.75 font-55-roman capitalize text-black"
          >
            {title}
          </Typography>
          <Typography
            variant="body-2"
            className="mt-4 lg:mt-8 2xl:mt-13.75 max-w-[494px] font-55-roman lowercase text-[#242424]"
          >
            {text}
          </Typography>
        </div>

        <ul className="grid gap-5.5 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.src}>
              <Image
                src={item.src}
                alt={item.alt}
                width={509}
                height={294}
                sizes="(min-width: 1280px) 27vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full rounded-[14px]"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
