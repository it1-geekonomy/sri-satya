import type { Metadata } from "next";
import { DashboardView } from "../_components/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard | Sri Satya Admin",
};

export default function AdminDashboardPage() {
  return <DashboardView />;
}
