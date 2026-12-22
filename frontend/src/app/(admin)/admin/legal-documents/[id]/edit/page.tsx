import type { Metadata } from "next";
import { CmsEditViewPage } from "../../../../_components/cms/CmsRouteViews";

export const instant = false;

export const metadata: Metadata = { title: "Edit Policy Document | Admin" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CmsEditViewPage moduleKey="legal-documents" id={id} />;
}
