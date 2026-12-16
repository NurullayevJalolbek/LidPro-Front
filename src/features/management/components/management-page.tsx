import Link from "next/link";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/layouts/crm-shell";
import { CrmIcon } from "@/components/ui/crm-icon";
import { PrivacySettings } from "@/features/privacy/components/privacy-settings";
import { CenterPermission, RoleType } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { metaSettings } from "@/features/leads/api/client";
import { MetaIntegrations } from "@/features/leads/components/meta-integrations";
import { getCurrentUser } from "@/features/auth/api/session";
import { getBranchCompanyOptions, getCenters, getCompany, getCompanyLocations, getSection } from "../api/client";
import { centerIdSchema } from "../schemas/management";
import type { Failure } from "../types";
import { Access } from "./access";
import { Branches } from "./branches";
import { Companies } from "./companies";
import { CompanyForm } from "./company-form";
import { Positions } from "./positions";
import { FailureNotice } from "./form-controls";
import { SettingsCount } from "./settings-count";
import { CrmSelect } from "./selection-controls";
import { buttonClass } from "./styles";
import "./management.css";

export const settingsSections = {
  companies: { path: routes.companies, label: "Kompaniyalar", icon: "building", permission: CenterPermission.ViewCompanies },
  branches: { path: routes.branches, label: "Filiallar", icon: "building", permission: CenterPermission.ViewBranches },
  users: { path: routes.users, label: "Xodimlar", icon: "students", permission: CenterPermission.ManageAccess },
  positions: { path: routes.positions, label: "Lavozimlar", icon: "team", permission: CenterPermission.ManageAccess },
  privacy: { path: routes.privacy, label: "Maxfiylik siyosati", icon: "team", permission: CenterPermission.ManageAccess },
  leadIntegrations: { path: routes.leadIntegrations, label: "Lidlar va integratsiyalar", icon: "leads", permission: CenterPermission.ManageLeadSettings },
  roles: { path: routes.roles, label: "Rollar va ruxsatlar", icon: "team", permission: CenterPermission.ManageAccess },
} as const;

type SettingsSection = keyof typeof settingsSections;
const organizationSections = ["companies", "branches"] as const;
const sectionOrder = [...organizationSections, "users", "positions", "roles", "leadIntegrations", "privacy"] as const;
const isOrganization = (section: SettingsSection) => organizationSections.some((item) => item === section);

const forbidden: Failure = { ok: false, status: 403, message: "Bu markaz yoki bo‘lim uchun ruxsatingiz yo‘q." };

export async function ManagementPage({ section, selected, companyForm }: {
  section?: SettingsSection; selected?: string; companyForm?: string;
}) {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);

  const centers = await getCenters();
  if (!centers.ok) {
    return (
      <CrmShell user={user} title="Sozlamalar" activePath={routes.settings}>
        <main className="crm-content"><FailureNotice failure={centers} /></main>
      </CrmShell>
    );
  }

  const allowed = sectionOrder.filter((item) =>
    centers.data.some((center) => center.permissions.includes(settingsSections[item].permission)));
  const activeSection = section ?? allowed.find((item) => selected === undefined ||
    centers.data.some((center) => String(center.id) === selected && center.permissions.includes(settingsSections[item].permission)))
    ?? allowed[0] ?? "companies";
  const superAdmin = user.role === RoleType.SuperAdmin;
  if (superAdmin && !section && !allowed.length) redirect(routes.privacy + "?center=global");
  const globalPolicy = superAdmin && section === "privacy" && selected === "global";
  const config = settingsSections[activeSection];
  const available = centers.data.filter((center) => center.permissions.includes(config.permission));
  const chosen = selected === undefined ? available[0] : available.find((center) => String(center.id) === selected);

  function destination(item: SettingsSection) {
    const { path, permission } = settingsSections[item];
    return chosen?.permissions.includes(permission) ? `${path}?center=${chosen.id}` : path;
  }

  const primaryOrganization = allowed.find(isOrganization);
  const companyCenterAvailable = allowed.includes("companies");

  let error = forbidden;
  if (!globalPolicy && !chosen && selected !== undefined) {
    const id = /^\d+$/.test(selected) ? centerIdSchema.safeParse(Number(selected)) : null;
    if (!id?.success) {
      error = { ok: false, status: 404, message: "O‘quv markazi topilmadi." };
    } else {
      const lookup = activeSection === "privacy" ? forbidden : activeSection === "leadIntegrations" ? await metaSettings(id.data)
        : await getSection(id.data, activeSection === "users" || activeSection === "roles" ? "access" : activeSection);
      if (!lookup.ok) error = lookup;
    }
  }

  const [counts, content] = await Promise.all([
    chosen && (chosen.permissions.includes(CenterPermission.ManageAccess) || chosen.permissions.includes(CenterPermission.ViewBranches))
      ? getSection(chosen.id, "settingsCounts")
      : null,
    chosen ? SectionContent({ section: activeSection, center: chosen.id, permissions: chosen.permissions, companyForm }) : null,
  ]);

  return (
    <CrmShell user={user} centers={centers.data} activeCenter={chosen?.id} activePath={config.path} title="Sozlamalar">
      <main className="crm-content crm-settings-layout mx-auto max-w-[1440px]">
        {(allowed.length > 0 || superAdmin) && (
          <aside className="crm-panel crm-settings-sidebar">
            <nav aria-label="Sozlamalar bo‘limlari" className="grid gap-1">
              {primaryOrganization && (
                <Link href={destination(primaryOrganization)} className="crm-settings-link"
                  aria-current={isOrganization(activeSection) ? "true" : undefined}
                  data-organization-active={isOrganization(activeSection) || undefined}>
                  <CrmIcon name="building" className="size-[18px] shrink-0" />
                  {companyCenterAvailable ? "Kompaniyalar" : "Filiallar"}
                  {!companyCenterAvailable && chosen && counts && <SettingsCount center={chosen.id} initial={counts} kind="branches" />}
                </Link>
              )}
              {allowed.filter((item) => !isOrganization(item)).map((item) => (
                <Link key={item} href={destination(item)} className="crm-settings-link"
                  aria-current={!globalPolicy && item === activeSection ? "page" : undefined}>
                  <CrmIcon name={settingsSections[item].icon} className="size-[18px] shrink-0" />
                  {settingsSections[item].label}
                  {item === "users" && chosen && counts && <SettingsCount center={chosen.id} initial={counts} kind="members" />}
                </Link>
              ))}
              {superAdmin && (
                <Link href={routes.privacy + "?center=global"} className="crm-settings-link" aria-current={globalPolicy ? "page" : undefined}>
                  <CrmIcon name="team" className="size-[18px] shrink-0" />
                  Maxfiylik siyosati · LidPro
                </Link>
              )}
            </nav>
            {available.length === 1 && chosen && (
              <p className="crm-settings-context crm-muted min-w-0 text-xs">
                Ish maydoni <span className="mt-1 block break-words text-sm font-semibold">{chosen.name}</span>
              </p>
            )}
            {!globalPolicy && available.length > 1 && (
              <form action={config.path} method="get" className="crm-settings-context grid gap-2">
                <label className="text-xs font-semibold">
                  CRM ish maydoni
                  <CrmSelect name="center" className="mt-1.5" defaultValue={chosen?.id ?? available[0].id}>
                    {available.map((center) => <option value={center.id} key={center.id}>{center.name}</option>)}
                  </CrmSelect>
                </label>
                <button className={buttonClass} type="submit">Tanlash</button>
              </form>
            )}
          </aside>
        )}
        <div className="min-w-0">
          {isOrganization(activeSection) && !companyForm && allowed.filter(isOrganization).length > 1 && (
            <nav aria-label="Kompaniya bo‘limlari" className="crm-company-tabs">
              {organizationSections.filter((item) => allowed.includes(item)).map((item) => (
                <Link href={destination(item)} key={item} aria-current={!globalPolicy && item === activeSection ? "page" : undefined}>
                  {settingsSections[item].label}
                  {item === "branches" && chosen && counts && <SettingsCount center={chosen.id} initial={counts} kind="branches" />}
                </Link>
              ))}
            </nav>
          )}
          {globalPolicy ? <PrivacySettings center={null} /> : chosen ? content : <FailureNotice failure={error} />}
        </div>
      </main>
    </CrmShell>
  );
}

async function SectionContent({ section, center, permissions, companyForm }: {
  section: SettingsSection; center: number; permissions: CenterPermission[]; companyForm?: string;
}) {
  if (section === "companies") {
    const canManage = permissions.includes(CenterPermission.ManageCompanies);

    if (companyForm !== undefined) {
      if (!canManage) return <FailureNotice failure={forbidden} />;
      const company = companyForm === "new" ? null : centerIdSchema.safeParse(Number(companyForm));
      if (company && (!/^\d+$/.test(companyForm) || !company.success)) {
        return <FailureNotice failure={{ ok: false, status: 404, message: "Kompaniya topilmadi." }} />;
      }
      const [locations, record] = await Promise.all([
        getCompanyLocations(center),
        company ? getCompany(center, company.data) : null,
      ]);
      if (!locations.ok) return <FailureNotice failure={locations} />;
      if (record && !record.ok) return <FailureNotice failure={record} />;
      return <CompanyForm key={`${center}-${companyForm}`} center={center} company={record?.data} locations={locations.data} />;
    }

    const result = await getSection(center, section);
    return result.ok
      ? <Companies key={center} center={center} initial={result.data} canManage={canManage} />
      : <FailureNotice failure={result} />;
  }

  if (section === "branches") {
    const canCreate = permissions.includes(CenterPermission.CreateBranch);
    const canEdit = permissions.includes(CenterPermission.EditBranch);
    const [result, companyOptions] = await Promise.all([
      getSection(center, section),
      canCreate || canEdit ? getBranchCompanyOptions(center) : null,
    ]);
    return result.ok
      ? <Branches key={center} initial={result.data} center={center} canCreate={canCreate} canEdit={canEdit}
          companyOptions={companyOptions} />
      : <FailureNotice failure={result} />;
  }
  if (section === "privacy") return <PrivacySettings center={center} />;
  if (section === "leadIntegrations") {
    const result = await metaSettings(center);
    return result.ok ? <MetaIntegrations key={center} center={center} initial={result.data} /> : <FailureNotice failure={result} />;
  }

  if (section === "positions") {
    const result = await getSection(center, section);
    return result.ok
      ? <Positions key={center} initial={result.data} center={center} />
      : <FailureNotice failure={result} />;
  }
  const result = await getSection(center, "access");
  return result.ok ? <Access key={`${center}-${section}`} view={section} initial={result.data} center={center} /> : <FailureNotice failure={result} />;
}
