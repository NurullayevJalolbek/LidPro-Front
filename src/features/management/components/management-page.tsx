import { redirect } from "next/navigation";
import { CrmShell } from "@/components/layouts/crm-shell";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { getCurrentUser } from "@/features/auth/api/session";
import { getCenters, getSection } from "../api/client";
import { centerIdSchema } from "../schemas/management";
import type { Failure, Section } from "../types";
import { Access } from "./access";
import { Branches } from "./branches";
import { CenterSettings } from "./center-settings";
import { FailureNotice } from "./form-controls";
import { buttonClass } from "./styles";
import "./management.css";

const sections = {
  center: { path: routes.centerSettings, title: "O‘quv markazi sozlamalari", permission: CenterPermission.ViewCenter },
  branches: { path: routes.branches, title: "Filiallar", permission: CenterPermission.ViewBranches },
  access: { path: routes.users, title: "Foydalanuvchilar, rollar va ruxsatlar", permission: CenterPermission.ManageAccess },
} as const;

const forbidden: Failure = { ok: false, status: 403, message: "Bu markaz yoki bo‘lim uchun ruxsatingiz yo‘q." };

export async function ManagementPage({ section, selected }: { section: Section; selected?: string }) {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);

  const config = sections[section];
  const centers = await getCenters();
  if (!centers.ok) {
    return (
      <CrmShell user={user} title={config.title}>
        <main className="crm-content"><FailureNotice failure={centers} /></main>
      </CrmShell>
    );
  }

  const available = centers.data.filter((center) => center.permissions.includes(config.permission));
  const chosen = selected === undefined ? available[0] : available.find((center) => String(center.id) === selected);

  let error = forbidden;
  if (!chosen && selected !== undefined) {
    const id = /^\d+$/.test(selected) ? centerIdSchema.safeParse(Number(selected)) : null;
    if (!id?.success) {
      error = { ok: false, status: 404, message: "O‘quv markazi topilmadi." };
    } else {
      const lookup = await getSection(id.data, section);
      if (!lookup.ok) error = lookup;
    }
  }

  return (
    <CrmShell user={user} centers={centers.data} activePath={config.path} title={config.title}>
      <main className="crm-content mx-auto grid max-w-[1320px] gap-4">
        {available.length > 0 && (
          <form action={config.path} method="get" className="crm-panel crm-insight flex flex-wrap items-end justify-between gap-3">
            <label className="min-w-0 text-sm font-semibold">
              O‘quv markazi
              <select name="center" className="crm-input mt-1.5 block max-w-full rounded-xl px-3 py-2.5" defaultValue={chosen?.id ?? available[0].id}>
                {available.map((center) => <option value={center.id} key={center.id}>{center.name}</option>)}
              </select>
            </label>
            <button className={buttonClass} type="submit">Markazni tanlash</button>
          </form>
        )}
        {chosen ? <SectionContent section={section} center={chosen.id} permissions={chosen.permissions} userId={user.id} /> : <FailureNotice failure={error} />}
      </main>
    </CrmShell>
  );
}

async function SectionContent({ section, center, permissions, userId }: {
  section: Section; center: number; permissions: CenterPermission[]; userId: number;
}) {
  if (section === "center") {
    const result = await getSection(center, section);
    return result.ok
      ? <CenterSettings key={center} initial={result.data} canEdit={permissions.includes(CenterPermission.EditCenter)} isOwner={result.data.owner_user_id === userId} />
      : <FailureNotice failure={result} />;
  }
  if (section === "branches") {
    const result = await getSection(center, section);
    return result.ok
      ? <Branches key={center} initial={result.data} center={center} canCreate={permissions.includes(CenterPermission.CreateBranch)} canEdit={permissions.includes(CenterPermission.EditBranch)} />
      : <FailureNotice failure={result} />;
  }
  const result = await getSection(center, section);
  return result.ok ? <Access key={center} initial={result.data} center={center} /> : <FailureNotice failure={result} />;
}
