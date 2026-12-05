import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { getServiceMetadata } from "@/domains/services/data";

const slug = "building-services-utilities";
export const metadata = getServiceMetadata(slug);

export default function BuildingServicesUtilitiesPage() {
  return <ServiceDetailPage slug={slug} />;
}
