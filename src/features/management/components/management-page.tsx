import Link from "next/link";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/layouts/crm-shell";
import { CrmIcon } from "@/components/ui/crm-icon";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { getCurrentUser } from "@/features/auth/api/session";
import { getCenters, getSection } from "../api/client";
import { centerIdSchema } from "../schemas/management";
import type { Failure } from "../types";
import { Access } from "./access";
import { Branches } from "./branches";
import { CenterSettings } from "./center-settings";
import { FailureNotice } from "./form-controls";
import { buttonClass } from "./styles";
import "./management.css";

export const settingsSections = {
  center: { path: routes.settings, label: "O‘quv markazi", icon: "settings", permission: CenterPermission.ViewCenter },
  branches: { path: routes.branches, label: "Filiallar", icon: "building", permission: CenterPermission.ViewBranches },
  users: { path: routes.users, label: "Foydalanuvchilar", icon: "students", permission: CenterPermission.ManageAccess },
  roles: { path: routes.roles, label: "Rollar va ruxsatlar", icon: "team", permission: CenterPermission.ManageAccess },
} as const;

type SettingsSection = keyof typeof settingsSections;

const forbidden: Failure = { ok: false, status: 403, message: "Bu markaz yoki bo‘lim uchun ruxsatingiz yo‘q." };

export async function ManagementPage({ section, selected }: { section: SettingsSection; selected?: string }) {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);

  const config = settingsSections[section];
  const centers = await getCenters();
  if (!centers.ok) {
    return (
      <CrmShell user={user} title="Sozlamalar" activePath={config.path}>
        <main className="crm-content"><FailureNotice failure={centers} /></main>
      </CrmShell>
    );
  }

  const allowed = Object.entries(settingsSections).filter(([, setting]) =>
    centers.data.some((center) => center.permissions.includes(setting.permission)));
  const available = centers.data.filter((center) => center.permissions.includes(config.permission));
  const chosen = selected === undefined ? available[0] : available.find((center) => String(center.id) === selected);
  if (section === "center" && selected === undefined && !chosen && allowed.length > 0) {
    redirect(allowed[0][1].path);
  }

  let error = forbidden;
  if (!chosen && selected !== undefined) {
    const id = /^\d+$/.test(selected) ? centerIdSchema.safeParse(Number(selected)) : null;
    if (!id?.success) {
      error = { ok: false, status: 404, message: "O‘quv markazi topilmadi." };
    } else {
      const lookup = await getSection(id.data, section === "users" || section === "roles" ? "access" : section);
      if (!lookup.ok) error = lookup;
    }
  }

  return (
    <CrmShell user={user} centers={centers.data} activePath={config.path} title="Sozlamalar">
      <main className="crm-content crm-settings-layout mx-auto max-w-[1440px]">
        {allowed.length > 0 && (
          <aside className="crm-panel crm-settings-sidebar">
            <nav aria-label="Sozlamalar bo‘limlari" className="grid gap-1">
              {allowed.map(([key, setting]) => {
                const center = chosen?.permissions.includes(setting.permission) ? chosen.id : null;
                return (
                  <Link key={key} href={center ? `${setting.path}?center=${center}` : setting.path}
                    className="crm-settings-link" aria-current={key === section ? "page" : undefined}>
                    <CrmIcon name={setting.icon} className="size-[18px] shrink-0" />
                    {setting.label}
                  </Link>
                );
              })}
            </nav>
            {available.length === 1 && chosen && (
              <p className="crm-settings-context crm-muted min-w-0 text-xs">
                Markaz <span className="mt-1 block break-words text-sm font-semibold">{chosen.name}</span>
              </p>
            )}
            {available.length > 1 && (
              <form action={config.path} method="get" className="crm-settings-context grid gap-2">
                <label className="text-xs font-semibold">
                  O‘quv markazi
                  <select name="center" className="crm-input mt-1.5 block w-full rounded-xl px-2 py-2 text-sm" defaultValue={chosen?.id ?? available[0].id}>
                    {available.map((center) => <option value={center.id} key={center.id}>{center.name}</option>)}
                  </select>
                </label>
                <button className={buttonClass} type="submit">Tanlash</button>
              </form>
            )}
          </aside>
        )}
        <div className="min-w-0">
          {chosen ? <SectionContent section={section} center={chosen.id} permissions={chosen.permissions} userId={user.id} /> : <FailureNotice failure={error} />}
        </div>
      </main>
    </CrmShell>
  );
}

async function SectionContent({ section, center, permissions, userId }: {
  section: SettingsSection; center: number; permissions: CenterPermission[]; userId: number;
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
  const result = await getSection(center, "access");
  return result.ok ? <Access key={`${center}-${section}`} view={section} initial={result.data} center={center} /> : <FailureNotice failure={result} />;
}
