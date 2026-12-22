import type { Metadata } from "next";
import Navbar from "@/shared/components/navbar/Navbar";
import Footer from "@/shared/components/footer/Footer";
import { NotFoundContent } from "@/shared/components/NotFoundContent";

export const metadata: Metadata = {
  title: "Page Not Found | Sri Satya Constructions",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#202020]">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <NotFoundContent />
      </main>
      <Footer />
    </div>
  );
}
