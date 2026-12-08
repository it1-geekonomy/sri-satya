import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { AdminCmsBreadcrumb } from "../_components/cms/AdminCmsBreadcrumb";
import { CMS_MODULES } from "../_constants/cms-modules";
import { getDashboardBreadcrumbs } from "../_lib/cms-breadcrumbs";

export default function AdminDashboardPage() {
  const modules = Object.values(CMS_MODULES);

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-[#e5e5e2] pb-5">
        <AdminCmsBreadcrumb items={getDashboardBreadcrumbs()} />
        <Typography variant="body-2" className="mt-3 font-45-light! text-[#626260]">
          Select a module below to view, create, update, or manage website content.
        </Typography>
      </div>

export default function AdminDashboardPage() {
  return <DashboardView />;
}
