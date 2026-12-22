"use client";

import { Typography } from "@/lib/Typography";
import { LogoMarquee } from "@/shared/components/marquee/LogoMarquee";
import { CLIENTS } from "../data";
import { getClientLogos } from "../api";
import { useApiData } from "@/lib/useApiData";

/**
 * Figma: About us → "Our clients" (Frame 214). Logos scroll continuously and can be dragged; pauses on hover.
 * Logos come from the CMS (admin → Clients), loaded in the browser. Hidden while loading and when no client is published.
 */
export function OurClients() {
  const { title } = CLIENTS;
  const logos = useApiData(getClientLogos);
  if (!logos?.length) return null;

  return (
    <section aria-labelledby="clients-title" className="bg-[#ffffff] pt-8 md:pt-14 lg:pt-24 2xl:pt-35">
      <Typography
        id="clients-title"
        variant="heading-1"
        as="h2"
        className="px-5 text-center font-55-roman uppercase text-[#000000]"
      >
        {title}
      </Typography>

      <LogoMarquee logos={logos} duration={35} className="mt-6 md:mt-8 lg:mt-16 2xl:mt-25" />
    </section>
  );
}
