import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { CrmIcon, type CrmIconName } from "@/components/ui/crm-icon";
import { CenterPermission, RoleType, roleLabels } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { crmRailCookie, crmThemeCookie } from "@/constants/theme";
import { LogoutButton } from "@/features/auth/components/logout-button";
import type { CenterSummary } from "@/features/management/types";
import type { User } from "@/features/auth/types";
import { StudentMenu } from "@/features/students/components/student-menu";
import { CrmFrame } from "./crm-frame";
import "./crm-shell.css";

const modules = [
  { label: "Lidlar", icon: "leads" },
  { label: "O‘quvchilar", icon: "students" },
  { label: "Shaxmatka", icon: "schedule" },
  { label: "Davomat", icon: "calendar" },
  { label: "To‘lovlar", icon: "payments" },
  { label: "Hisobotlar", icon: "chart" },
] satisfies { label: string; icon: CrmIconName }[];

const settingsPermissions = [CenterPermission.ViewCompanies, CenterPermission.ViewBranches, CenterPermission.ManageAccess, CenterPermission.ManageLeadSettings];

export async function CrmShell({
  user, children, title = "Bosh sahifa", activePath = routes.home, centers = [], activeCenter,
}: { user: User; children: ReactNode; title?: string; activePath?: string; centers?: CenterSummary[]; activeCenter?: number }) {
  const preferences = await cookies();
  const preference = preferences.get(crmThemeCookie)?.value;
  const studentCenters = centers.filter(({ permissions }) => permissions.includes(CenterPermission.ViewStudents));
  const studentCenter = studentCenters.find(({ id }) => id === activeCenter) ?? studentCenters[0];
  const leadCenters = centers.filter(({ permissions }) => permissions.includes(CenterPermission.ViewLeads));
  const leadCenter = leadCenters.find(({ id }) => id === activeCenter) ?? leadCenters[0];
  const scheduleCenters = centers.filter(c => c.permissions.some(p => p === CenterPermission.ViewSchedule || p === CenterPermission.ManageSchedule));
  const scheduleCenter = scheduleCenters.find(c => c.id === activeCenter) ?? scheduleCenters[0];
  const initialTheme = preference === "light" ? "light" : "dark";

  return (
    <CrmFrame
      initialExpanded={preferences.get(crmRailCookie)?.value === "expanded"}
      initialTheme={initialTheme}
      title={title}
      navigation={
        <>
          <Link href={routes.home} className="crm-logo" title="LidPro CRM">
            <Image src="/lidpro-app-icon.svg" alt="LidPro CRM" width={44} height={44} unoptimized />
            <span aria-hidden="true">LidPro CRM</span>
          </Link>
          <nav id="crm-navigation" className="crm-nav" aria-label="Asosiy navigatsiya">
            <ul className="flex flex-col items-center gap-1.5">
              <li>
                <Link href={routes.home} className="crm-nav-icon" aria-label="Bosh sahifa" aria-current={activePath === routes.home ? "page" : undefined}>
                  <CrmIcon name="home" />
                </Link>
              </li>
              {modules.filter(m => m.icon !== "schedule" || scheduleCenter).map(({ label, icon }) => (
                <li key={label}>
                  {icon === "schedule" && scheduleCenter ? (
                    <Link href={routes.schedule + "?center=" + scheduleCenter.id} className="crm-nav-icon" aria-label={label} title={label}
                      aria-current={activePath === routes.schedule ? "page" : undefined}><CrmIcon name={icon} /></Link>
                  ) : icon === "leads" && leadCenter ? (
                    <Link href={routes.leads + "?center=" + leadCenter.id} className="crm-nav-icon" aria-label={label}
                      aria-current={activePath === routes.leads ? "page" : undefined}><CrmIcon name={icon} /></Link>
                  ) : icon === "students" && studentCenter ? <StudentMenu center={studentCenter.id} activePath={activePath} />
                    : <span className="crm-nav-icon" role="img" aria-label={label}><CrmIcon name={icon} /></span>}
                </li>
              ))}
              {(user.role === RoleType.SuperAdmin || centers.some(({ permissions }) => settingsPermissions.some((permission) => permissions.includes(permission)))) && (
                <li>
                  <Link href={routes.settings} className="crm-nav-icon" aria-label="Sozlamalar"
                    aria-current={activePath.startsWith(routes.settings) ? "page" : undefined}>
                    <CrmIcon name="settings" />
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </>
      }
      account={
        <details className="relative">
          <summary className="crm-account" title="Profil" aria-label="Profil">
            <span className="crm-avatar" aria-hidden="true">
              {Array.from(user.name.trim())[0]?.toLocaleUpperCase("uz")}
            </span>
            <span className="crm-account-name truncate text-sm font-semibold">{user.name}</span>
            <CrmIcon name="chevron" className="crm-account-chevron size-3.5" />
          </summary>
          <div className="crm-popover">
            <p className="break-words text-sm font-semibold">{user.name}</p>
            <p className="crm-muted mt-1 mb-3 break-all text-xs">
              {user.username}{user.role ? ` · ${roleLabels[user.role]}` : ""}
            </p>
            <LogoutButton />
          </div>
        </details>
      }
    >
      {children}
    </CrmFrame>
  );
}
