import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { LEADERSHIP } from "../data";

/** Figma: About us → "Meet our leadership team" (Frame 201). Cards 397×450, gap 28. */
export function LeadershipTeam() {
  const { eyebrow, title, members } = LEADERSHIP;

  return (
    <section aria-labelledby="leadership-title" className="bg-[#0f0303]">
      <Container className="pt-8 lg:pt-12 2xl:pt-14.5 pb-16 lg:pb-32 2xl:pb-60.25">
        <SectionEyebrow tone="light">{eyebrow}</SectionEyebrow>

        <Typography
          id="leadership-title"
          variant="heading-1"
          as="h2"
          className="mt-10 lg:mt-16 2xl:mt-25.5 text-center font-55-roman uppercase text-white"
        >
          {title}
        </Typography>

        <ul className="mx-auto mt-8 lg:mt-12 2xl:mt-17 grid max-w-[1247px] gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <li key={member.name}>
              <figure className="relative aspect-[397/450] overflow-hidden">
                <Image
                  src={member.image}
                  alt={`${member.name}, ${member.role}`}
                  fill
                  sizes="(min-width: 1024px) 21vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
                {/* Dark fade behind name/role so the white text is readable.
                    Figma: Leadership card › Rectangle 46 (133px of a 450px card, 3-stop linear gradient) */}
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-[29.6%] bg-linear-to-b from-transparent from-0% via-black/45 via-[32.5%] to-black to-[90.7%]"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex flex-col px-8 pb-4.5 text-white">
                  <Typography variant="label-3" as="span" className="font-65-medium">
                    {member.name}
                  </Typography>
                  <Typography variant="label-3" as="span" className="font-65-medium">
                    {member.role}
                  </Typography>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
