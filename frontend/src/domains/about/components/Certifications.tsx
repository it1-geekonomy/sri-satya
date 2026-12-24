"use client";

import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { CERTIFICATIONS } from "../data";
import { getCertificates } from "../api";
import { useApiData } from "@/lib/useApiData";
import { CertificateGallery } from "./CertificateGallery";

/**
 * Figma: About us → "Certifications" (Frame 215, 1920px): text 533 wide, gap 96, 4 certificates 264×367 (gap 22.6),
 * right edge 48px from the screen. Smaller screens: same layout, cards shrink; below xl the text goes on top.
 * Images come from the CMS (admin → Certifications). Row / carousel and the click-to-enlarge view: see CertificateGallery.
 * Loaded in the browser. Hidden while loading and when no certificate is published.
 */
export function Certifications() {
  const { eyebrow, title, text } = CERTIFICATIONS;
  const certificates = useApiData(getCertificates);
  if (!certificates?.length) return null;

  return (
    <section aria-labelledby="certifications-title" className="bg-[#ffffff]">
      <Container className="grid gap-6 md:gap-10 pt-8 md:pt-14 lg:pt-24 2xl:pt-36 pb-10 md:pb-16 lg:pb-28 2xl:pb-39 xl:grid-cols-[min-content_minmax(0,1fr)] xl:items-center xl:gap-16 2xl:gap-24 2xl:pr-12">
        {/* Desktop: column only as wide as the title (Figma 533px); the paragraph wraps to it, the certificates get the rest.
            The grid itself says min-content (not auto + w-min), because Safari sized an auto column by the full one-line text. */}
        <div className="xl:w-min">
          <SectionEyebrow textCase="uppercase" className="justify-center md:justify-start xl:whitespace-nowrap">{eyebrow}</SectionEyebrow>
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
            className="mt-4 lg:mt-8 xl:mt-16 2xl:mt-23 font-55-roman text-[#242424]"
          >
            {text}
          </Typography>
        </div>

        {/* min-w-0 lets the certificate row shrink (cards get smaller) instead of pushing the page wider. */}
        <div className="min-w-0">
          <CertificateGallery certificates={certificates} />
        </div>
      </Container>
    </section>
  );
}
