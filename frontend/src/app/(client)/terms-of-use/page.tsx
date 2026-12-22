import type { Metadata } from "next";
import PolicyContentSection from "@/domains/privacypolicy/components/privacypolicycontent";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsAndConditionsPage() {
  return (
    <PolicyContentSection
      kind="terms"
      fallbackTitle="Terms & Conditions"
      emptyMessage="Our Terms & Conditions will be published soon."
    />
  );
}