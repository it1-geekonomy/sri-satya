import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import ServiceDetailPage from "@/domains/services/components/ServiceDetailPage";
import { getServicePageMetadata } from "@/domains/services/api";

// The service's own content loads in the browser (see ServiceDetailPage).
export const instant = false;

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  "use cache";
  cacheLife("minutes");

  const { slug } = await params;
  return getServicePageMetadata(slug);
}

/**
 * Service detail: content comes from the CMS (admin → Services) by slug.
 * The slug is read here on the server and passed down; the service itself loads in the browser.
 */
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
