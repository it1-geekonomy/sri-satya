import type { Metadata } from "next";
import PolicyContentSection from "@/domains/privacypolicy/components/privacypolicycontent";

export const metadata: Metadata = { title: "Privacy Policy" };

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