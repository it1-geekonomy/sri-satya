import type { Metadata } from "next";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";

const CONTACT_BANNER = {
  title: "CONTACT US",
  image: "/contact/contactbanner.png",
} as const;

export const metadata: Metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  return (
    <main>
      <PageBanner title={CONTACT_BANNER.title} image={CONTACT_BANNER.image} />
    </main>
  );
}