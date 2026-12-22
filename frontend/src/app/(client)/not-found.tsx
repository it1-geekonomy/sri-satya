import type { Metadata } from "next";
import { NotFoundContent } from "@/shared/components/NotFoundContent";

export const metadata: Metadata = {
  title: "Page Not Found | Sri Satya Constructions",
  robots: { index: false, follow: false },
};

export default function ClientNotFound() {
  return <NotFoundContent />;
}
