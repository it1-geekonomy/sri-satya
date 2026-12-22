import type { Metadata } from "next";
import { CmsDetailViewPage } from "../../../_components/cms/CmsRouteViews";

export const instant = false;

export const metadata: Metadata = { title: "Lead Contact Details | Admin" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CmsDetailViewPage moduleKey="leads-contact" id={id} />;
}