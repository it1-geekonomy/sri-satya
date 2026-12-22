import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import PolicyContentSection from "@/domains/privacypolicy/components/privacypolicycontent";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.termsOfUse.path,
  STATIC_PAGE_SEO.termsOfUse.title,
  STATIC_PAGE_SEO.termsOfUse.description,
);

export default function TermsAndConditionsPage() {
  return (
    <PolicyContentSection
      kind="terms"
      fallbackTitle="Terms & Conditions"
      emptyMessage="Our Terms & Conditions will be published soon."
    />
  );
}