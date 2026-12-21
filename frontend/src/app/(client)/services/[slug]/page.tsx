import type { Metadata } from "next";
import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { resolveServiceBySlug } from "@/domains/services/api";
import { services } from "@/domains/services/data";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return Object.keys(services).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await resolveServiceBySlug(slug);
  if (!service) {
    return { title: "Service Not Found" };
  }

  return {
    title: service.title.join(" "),
    description: service.summary || service.overview[0],
  };
}

export default async function DynamicServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  return <ServiceDetailPage slug={slug} />;
}
