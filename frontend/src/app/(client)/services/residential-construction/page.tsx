import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { getServiceMetadata } from "@/domains/services/data";

const slug = "residential-construction";
export const metadata = getServiceMetadata(slug);

export default function ResidentialConstructionPage() {
  return <ServiceDetailPage slug={slug} />;
}
