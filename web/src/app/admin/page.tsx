import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Owner Admin Dashboard",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
