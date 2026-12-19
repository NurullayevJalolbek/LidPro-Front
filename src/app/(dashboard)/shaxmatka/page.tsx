import { redirect } from "next/navigation";
import { CrmShell } from "@/components/layouts/crm-shell";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { getCurrentUser } from "@/features/auth/api/session";
import { getCenters } from "@/features/management/api/client";
import { FailureNotice } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { buttonClass } from "@/features/management/components/styles";
import { readWeek } from "@/features/schedule/api/actions";
import { Board } from "@/features/schedule/components/board";
import "@/features/management/components/management.css";
import "@/features/schedule/components/schedule.css";

export const metadata = { title: "Shaxmatka" };

export default async function Page({ searchParams }: { searchParams: Promise<{ center?: string }> }) {
  const { center: selected } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);
  const centers = await getCenters();
  const available = centers.ok
    ? centers.data.filter((entry) =>
        entry.permissions.some(
          (p) => p === CenterPermission.ViewSchedule || p === CenterPermission.ManageSchedule,
        ),
      )
    : [];
  const center = selected === undefined ? available[0] : available.find(({ id }) => String(id) === selected);
  const options = center ? await readWeek(center.id) : null;

  return (
    <CrmShell
      user={user}
      centers={centers.ok ? centers.data : []}
      activeCenter={center?.id}
      activePath={routes.schedule}
      title="Shaxmatka"
    >
      <main className="crm-content grid min-w-0 gap-4">
        {center && available.length > 1 && (
          <form method="get" action={routes.schedule} className="flex items-end gap-2">
            <label className="crm-filter-field">
              Ish maydoni
              <CrmSelect name="center" defaultValue={center.id}>
                {available.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </CrmSelect>
            </label>
            <button type="submit" className={buttonClass}>
              Tanlash
            </button>
          </form>
        )}
        {!centers.ok ? (
          <FailureNotice failure={centers} />
        ) : !center ? (
          <FailureNotice
            failure={{ ok: false, status: 403, message: "Bu ish maydonining jadvaliga kirish ruxsatingiz yo‘q." }}
          />
        ) : options?.ok ? (
          <Board key={center.id} center={center.id} initial={options.data} permissions={center.permissions} />
        ) : (
          options && <FailureNotice failure={options} />
        )}
      </main>
    </CrmShell>
  );
}
