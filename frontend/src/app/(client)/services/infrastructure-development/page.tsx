import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { getServiceMetadata } from "@/domains/services/data";

const slug = "infrastructure-development";
export const metadata = getServiceMetadata(slug);

export default function InfrastructureDevelopmentPage() {
  return <ServiceDetailPage slug={slug} />;
}
