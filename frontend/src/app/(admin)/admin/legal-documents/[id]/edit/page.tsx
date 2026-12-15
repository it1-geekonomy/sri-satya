import type { Metadata } from "next";
import { CmsEditViewPage } from "../../../../_components/cms/CmsRouteViews";

export const metadata: Metadata = { title: "Edit Policy Document | Admin" };

export default function Page() {
  return <CmsEditViewPage moduleKey="legal-documents" />;
}
