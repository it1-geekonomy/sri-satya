import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { ABOUT_BANNER } from "@/domains/about/data";
import { WhoWeAre } from "@/domains/about/components/WhoWeAre";
import { PurposeValues } from "@/domains/about/components/PurposeValues";
import { LeadershipTeam } from "@/domains/about/components/LeadershipTeam";
import { OurClients } from "@/domains/about/components/OurClients";
import { Certifications } from "@/domains/about/components/Certifications";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.aboutUs.path,
  STATIC_PAGE_SEO.aboutUs.title,
  STATIC_PAGE_SEO.aboutUs.description,
);

export default function AboutUsPage() {
  return (
    <>
      <PageBanner image={ABOUT_BANNER.image} mobileImage={ABOUT_BANNER.mobileImage} title={ABOUT_BANNER.title} />
      <WhoWeAre />
      <PurposeValues />
      <LeadershipTeam />
      <OurClients />
      <Certifications />
    </>
  );
}
