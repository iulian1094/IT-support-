import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, isTechOrAdmin } from "@/lib/auth/guards";
import { getExecutiveAnalytics } from "@/lib/analytics/queries";
import { ExecutiveDashboardClient } from "@/components/analytics/ExecutiveDashboardClient";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isTechOrAdmin(user.role)) redirect("/dashboard");

  const initialData = await getExecutiveAnalytics("30d", "ALL");

  return <ExecutiveDashboardClient initialData={initialData} />;
}
