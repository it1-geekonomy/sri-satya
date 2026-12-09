import type { Metadata } from "next";
import { CmsListView } from "../../_components/cms/CmsListView";

export const metadata: Metadata = { title: "Certifications | Admin" };

export default function Page() {
  return <CmsListView moduleKey="certifications" />;
}
