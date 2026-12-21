import type { Metadata } from "next";
import { PageBanner } from "@/shared/components/page-banner/PageBanner";

const CONTACT_BANNER = {
  title: "CONTACT US",
  image: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663857691-ymdbh-rectangle-1-1-.webp",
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