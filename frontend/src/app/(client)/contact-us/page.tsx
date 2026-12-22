import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import BannerSection from "@/domains/contacus/components/bannersection";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.contactUs.path,
  STATIC_PAGE_SEO.contactUs.title,
  STATIC_PAGE_SEO.contactUs.description,
);
import ContactSection from "@/domains/contacus/components/ContactSection";
import MapSection from "@/domains/contacus/components/MapSection";
export default function ContactUsPage() {
  return (
     <>
      <BannerSection />
      <ContactSection />
      <MapSection />
    </>
  );
}
  