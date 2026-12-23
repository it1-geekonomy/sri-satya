import { Suspense } from "react";
import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import CTAsection from "@/shared/components/CTAsection";
import { getHomeBanners } from "@/domains/home/api";
import Homebanner from "@/domains/home/components/Homebanner";
import Aboutsection from "@/domains/home/components/aboutsection";
import { OurClients } from "@/domains/about/components/OurClients";
import OurServices from "@/domains/home/components/ourServices";
import OurProcess from "@/domains/home/components/ourProcess";
import OurProjects from "@/domains/home/components/ourProjects";
import { Certifications } from "@/domains/about/components/Certifications";
import OurBlogs from "@/domains/home/components/ourBlogs";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.home.path,
  STATIC_PAGE_SEO.home.title,
  STATIC_PAGE_SEO.home.description,
);

async function HomeBannerSection() {
  const initialBanners = await getHomeBanners();
  return <Homebanner initialSlides={initialBanners} />;
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<Homebanner initialSlides={[]} />}>
        <HomeBannerSection />
      </Suspense>
      <Aboutsection />
      <OurClients />
      <OurServices />
      <OurProcess />
      <OurProjects />
      <Certifications />
      <OurBlogs />
      <CTAsection />
    </>
  );
}
