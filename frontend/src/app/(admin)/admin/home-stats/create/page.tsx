import type { Metadata } from "next";
import { CmsCreateView } from "../../../_components/cms/CmsRouteViews";

export const metadata: Metadata = { title: "Create Home Stat | Admin" };

export default function Page() {
  return <CmsCreateView moduleKey="home-stats" />;
}
