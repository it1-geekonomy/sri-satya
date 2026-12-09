import type { Metadata } from "next";
import { CmsListView } from "../../_components/cms/CmsListView";

export const metadata: Metadata = { title: "Home Stats | Admin" };

export default function Page() {
  return <CmsListView moduleKey="home-stats" />;
}
