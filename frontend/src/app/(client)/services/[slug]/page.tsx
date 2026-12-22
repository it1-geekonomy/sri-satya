import { Suspense } from "react";
import type { Metadata } from "next";
import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { getServicePageMetadata } from "@/domains/services/api";

// Wait for the service content without a loading screen.
export const instant = false;

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  return getServicePageMetadata(slug);
}

async function ServiceRouteContent({ params }: ServicePageProps) {
  const { slug } = await params;
  return <ServiceDetailPage slug={slug} />;
}

export default function DynamicServicePage({ params }: ServicePageProps) {
  return (
    <Suspense fallback={null}>
      <ServiceRouteContent params={params} />
    </Suspense>
  );
}
