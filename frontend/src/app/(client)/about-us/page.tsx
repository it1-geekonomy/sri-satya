import type { Metadata } from "next";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";
import { ABOUT_BANNER } from "@/domains/about/data";
import { WhoWeAre } from "@/domains/about/components/WhoWeAre";
import { PurposeValues } from "@/domains/about/components/PurposeValues";
import { LeadershipTeam } from "@/domains/about/components/LeadershipTeam";
import { OurClients } from "@/domains/about/components/OurClients";
import { Certifications } from "@/domains/about/components/Certifications";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Sri Satya Constructions turns ambitious visions into enduring structures through quality construction, innovative engineering and thoughtful execution.",
};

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
