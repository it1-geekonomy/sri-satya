import ClientLayout from "@/app/(client)/layout";
import ClientPage from "@/app/(client)/page";

export { metadata } from "@/app/(client)/page";

export default function HomePage() {
  return (
    <ClientLayout>
      <ClientPage />
    </ClientLayout>
  );
}