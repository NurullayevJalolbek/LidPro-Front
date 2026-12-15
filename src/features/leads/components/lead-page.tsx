import { redirect } from "next/navigation";
import { CrmShell } from "@/components/layouts/crm-shell";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { getCurrentUser } from "@/features/auth/api/session";
import { getCenters } from "@/features/management/api/client";
import { FailureNotice } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { buttonClass } from "@/features/management/components/styles";
import { leadOptions, leadResults } from "../api/client";
import { LeadWorkspace } from "./lead-workspace";
import "@/features/management/components/management.css";
import "./leads.css";

export async function LeadPage({ selected }: { selected?: string }) {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);
  const centers = await getCenters();
  const available = centers.ok
    ? centers.data.filter((entry) => entry.permissions.includes(CenterPermission.ViewLeads)) : [];
  const center = selected === undefined ? available[0] : available.find(({ id }) => String(id) === selected);
  const options = center ? await leadOptions(center.id) : null;

  return (
    <CrmShell user={user} centers={centers.ok ? centers.data : []} activeCenter={center?.id} activePath={routes.leads} title="Lidlar">
      <main className="crm-content grid min-w-0 gap-4">
        {center && available.length > 1 && (
          <form method="get" action={routes.leads} className="flex items-end gap-2">
            <label className="crm-filter-field">Ish maydoni
              <CrmSelect name="center" defaultValue={center.id}>
                {available.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </CrmSelect>
            </label>
            <button type="submit" className={buttonClass}>Tanlash</button>
          </form>
        )}
        {!centers.ok ? <FailureNotice failure={centers} /> : !center
          ? <FailureNotice failure={{ ok: false, status: 403, message: "Bu ish maydonining lidlariga kirish ruxsatingiz yo‘q." }} />
          : options?.ok
            ? <LeadContent center={center.id} permissions={center.permissions} options={options.data} />
            : options && <FailureNotice failure={options} />}
      </main>
    </CrmShell>
  );
}

async function LeadContent({ center, permissions, options }: {
  center: number; permissions: CenterPermission[]; options: import("../types").Options;
}) {
  const initialFilters = { pipeline_id: options.pipelines[0].id, view: "board" as const };
  const initial = await leadResults(center, initialFilters);
  return <LeadWorkspace key={center} center={center} permissions={permissions} initial={initial}
    initialOptions={options} initialFilters={initialFilters} />;
}
