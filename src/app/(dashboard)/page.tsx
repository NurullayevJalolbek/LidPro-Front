import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/layouts/crm-shell";
import { routes } from "@/constants/routes";
import { getCurrentUser } from "@/features/auth/api/session";
import { getCenters } from "@/features/management/api/client";
import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";

export const metadata: Metadata = { title: "Bosh sahifa" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);

  const centers = await getCenters();

  return (
    <CrmShell user={user} centers={centers.ok ? centers.data : []}>
      <DashboardOverview />
    </CrmShell>
  );
}
