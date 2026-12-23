import Navbar from "@/shared/components/navbar/Navbar";
import Footer from "@/shared/components/footer/Footer";
import PageTransition from "@/shared/components/pagetransition";
import NoInnerScroll from "@/shared/components/NoInnerScroll";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PageTransition />
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
      <NoInnerScroll />
    </div>
  );
}