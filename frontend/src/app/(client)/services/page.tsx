import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import { Typography } from "@/lib/Typography";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.services.path,
  STATIC_PAGE_SEO.services.title,
  STATIC_PAGE_SEO.services.description,
);

export default function ServicesPage() {
  return (
    <main className="flex min-h-[calc(100vh-93px)] w-full items-center justify-center px-5">
      <Typography variant="heading-1" className="text-center font-bold text-[#6B1720]">
        Services
      </Typography>
    </main>
  );
}