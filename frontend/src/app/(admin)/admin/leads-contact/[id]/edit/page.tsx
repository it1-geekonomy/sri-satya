import type { Metadata } from "next";
import { CmsEditViewPage } from "../../../../_components/cms/CmsRouteViews";

export const instant = false;

export const metadata: Metadata = { title: "Edit Lead Contact | Admin" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CmsEditViewPage moduleKey="leads-contact" id={id} />;
}