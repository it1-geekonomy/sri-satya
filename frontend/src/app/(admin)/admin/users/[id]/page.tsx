import type { Metadata } from "next";
import { CmsDetailViewPage } from "../../../_components/cms/CmsRouteViews";

export const metadata: Metadata = { title: "User Details | Admin" };

export default function Page() {
  return <CmsDetailViewPage moduleKey="users" />;
}