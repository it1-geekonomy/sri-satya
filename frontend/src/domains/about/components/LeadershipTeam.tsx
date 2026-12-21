"use client";

import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { LeaderCards } from "./LeaderCards";
import { LEADERSHIP } from "../data";
import { getLeaders } from "../api";
import { useApiData } from "@/lib/useApiData";

/**
 * Figma: About us → "Meet our leadership team" (Frame 201). Cards 397×450, gap 28.
 * Members come from the CMS (admin → Teams), loaded in the browser. Hidden while loading and when there are none.
 */
export function LeadershipTeam() {
  const { eyebrow, title } = LEADERSHIP;
  const members = useApiData(getLeaders);
  if (!members?.length) return null;

  return (
    <section aria-labelledby="leadership-title" className="bg-[#0f0303]">
      <Container className="pt-8 lg:pt-12 2xl:pt-15 pb-10 md:pb-16 lg:pb-32 2xl:pb-60">
        <SectionEyebrow tone="light" className="justify-center md:justify-start">{eyebrow}</SectionEyebrow>

        <Typography
          id="leadership-title"
          variant="heading-1"
          as="h2"
          className="mt-6 md:mt-10 lg:mt-16 2xl:mt-26 text-center font-55-roman uppercase text-[#ffffff]"
        >
          {title}
        </Typography>

        <LeaderCards members={members} />
      </Container>
    </section>
  );
}
