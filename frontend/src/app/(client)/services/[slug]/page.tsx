import type { Metadata } from "next";
import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { getServicePageMetadata } from "@/domains/services/api";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  return getServicePageMetadata(slug);
}

export default async function DynamicServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  return <ServiceDetailPage slug={slug} />;
}
