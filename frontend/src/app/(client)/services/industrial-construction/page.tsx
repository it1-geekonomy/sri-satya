import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { getServiceMetadata } from "@/domains/services/data";

const slug = "industrial-construction";
export const metadata = getServiceMetadata(slug);

export default function IndustrialConstructionPage() {
  return <ServiceDetailPage slug={slug} />;
}
