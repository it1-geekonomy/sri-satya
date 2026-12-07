import type { Metadata } from "next";
import { CmsDetailViewPage } from "../../../_components/cms/CmsRouteViews";

export const metadata: Metadata = { title: "Certification Details | Admin" };

export default function Page() {
  return <CmsDetailViewPage moduleKey="certifications" />;
}