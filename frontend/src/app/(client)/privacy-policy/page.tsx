import type { Metadata } from "next";
import { buildPageMetadata, STATIC_PAGE_SEO } from "@/shared/constants/seo";
import PolicyContentSection from "@/domains/privacypolicy/components/privacypolicycontent";

export const metadata: Metadata = buildPageMetadata(
  STATIC_PAGE_SEO.privacyPolicy.path,
  STATIC_PAGE_SEO.privacyPolicy.title,
  STATIC_PAGE_SEO.privacyPolicy.description,
);

export default function PrivacyPolicyPage() {
  return (
    <>
      <PolicyContentSection
        kind="privacy"
        fallbackTitle="Privacy Policy"
        emptyMessage="Our Privacy Policy will be published soon."
      />
    </>
  );
}