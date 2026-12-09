import type { Metadata } from "next";
import { AdminLoginForm } from "./_components/AdminLoginForm";

export const metadata: Metadata = {
  title: "Sign in | Admin",
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
