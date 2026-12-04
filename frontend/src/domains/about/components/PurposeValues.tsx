import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { PURPOSE_VALUES } from "../data";

/** Figma: About us → "Our purpose & values" (Frame 189). Image and text alternate sides on desktop. */
export function PurposeValues() {
  const { eyebrow, items } = PURPOSE_VALUES;

  return (
    <section aria-label="Our purpose and values" className="bg-white">
      <Container className="pt-4 lg:pt-8 2xl:pt-10.5 pb-14 lg:pb-16 2xl:pb-21.75">
        <SectionEyebrow>{eyebrow}</SectionEyebrow>

        <div className="mt-6 lg:mt-8 2xl:mt-9.5 flex flex-col gap-12 lg:gap-16 2xl:gap-23.5">
          {items.map((item, index) => {
            const imageRight = index % 2 === 1;
            return (
              <article
                key={item.title}
                className="grid items-start gap-6 lg:grid-cols-2 lg:gap-12 2xl:gap-27.5"
              >
                <div className={cn("relative aspect-[781/265] w-full overflow-hidden", imageRight && "lg:order-2")}>
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>

                <div className={cn("flex flex-col gap-3.5 lg:pt-2 2xl:pt-3.25", imageRight && "lg:order-1")}>
                  <Typography
                    variant="heading-1"
                    as="h3"
                    className="font-55-roman capitalize text-black"
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="body-2"
                    className="max-w-[748px] font-55-roman lowercase text-[#242424]"
                  >
                    {item.text}
                  </Typography>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
