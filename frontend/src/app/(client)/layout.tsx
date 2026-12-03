import Navbar from "@/shared/components/navbar/Navbar";
import Footer from "@/shared/components/footer/Footer";

/** Public website shell. Admin routes live in (admin) without this chrome. */
export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  );
}
