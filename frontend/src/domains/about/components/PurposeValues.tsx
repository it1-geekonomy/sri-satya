import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { PURPOSE_VALUES } from "../data";
import { PurposeImage } from "./PurposeImage";

/** Figma: About us → "Our purpose & values" (Frame 189). Image and text alternate sides on desktop. */
export function PurposeValues() {
  const { eyebrow, items } = PURPOSE_VALUES;

  return (
    <section aria-label="Our purpose and values" className="bg-[#ffffff]">
      <Container className="pt-4 lg:pt-8 2xl:pt-11 pb-8 md:pb-14 lg:pb-16 2xl:pb-22">
        <SectionEyebrow className="justify-center md:justify-start">{eyebrow}</SectionEyebrow>

        <div className="mt-6 lg:mt-8 2xl:mt-10 flex flex-col gap-8 md:gap-12 lg:gap-16 2xl:gap-24">
          {items.map((item, index) => {
            const imageRight = index % 2 === 1;
            return (
              <article
                key={item.title}
                className="grid items-start gap-6 lg:grid-cols-2 lg:gap-12 2xl:gap-28"
              >
                <PurposeImage src={item.image.src} alt={item.image.alt} className={cn(imageRight && "lg:order-2")} />

                <div className={cn("flex flex-col gap-3.5 xl:gap-6 2xl:gap-8", imageRight && "lg:order-1")}>
                  <Typography
                    variant="heading-1"
                    as="h3"
                    className="text-center md:text-left lg:leading-none font-55-roman capitalize text-[#000000]"
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="body-2"
                    className="font-55-roman lowercase text-[#242424]"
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
