import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { CrmIcon, type CrmIconName } from "@/components/ui/crm-icon";
import { CenterPermission, roleLabels } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { crmThemeCookie } from "@/constants/theme";
import { LogoutButton } from "@/features/auth/components/logout-button";
import type { CenterSummary } from "@/features/management/types";
import type { User } from "@/features/auth/types";
import { CrmFrame } from "./crm-frame";
import "./crm-shell.css";

const modules = [
  { label: "Lidlar", icon: "leads" },
  { label: "O‘quvchilar", icon: "students" },
  { label: "Guruhlar", icon: "groups" },
  { label: "Davomat", icon: "calendar" },
  { label: "To‘lovlar", icon: "payments" },
  { label: "Hisobotlar", icon: "chart" },
] satisfies { label: string; icon: CrmIconName }[];

const settingsPermissions = [CenterPermission.ViewCenter, CenterPermission.ViewBranches, CenterPermission.ManageAccess];

export async function CrmShell({
  user, children, title = "Bosh sahifa", activePath = routes.home, centers = [],
}: { user: User; children: ReactNode; title?: string; activePath?: string; centers?: CenterSummary[] }) {
  const preference = (await cookies()).get(crmThemeCookie)?.value;
  const initialTheme = preference === "light" ? "light" : "dark";

  return (
    <CrmFrame
      initialTheme={initialTheme}
      title={title}
      navigation={
        <aside className="crm-rail flex flex-col items-center">
          <Link href={routes.home} className="crm-logo" title="LidPro CRM">
            <Image src="/lidpro-app-icon.svg" alt="LidPro CRM" width={44} height={44} unoptimized />
          </Link>
          <nav className="crm-nav" aria-label="Asosiy navigatsiya">
            <ul className="flex flex-col items-center gap-1.5">
              <li>
                <Link href={routes.home} className="crm-nav-icon" title="Bosh sahifa" aria-label="Bosh sahifa" aria-current={activePath === routes.home ? "page" : undefined}>
                  <CrmIcon name="home" />
                </Link>
              </li>
              {modules.map(({ label, icon }) => (
                <li key={label}>
                  <span className="crm-nav-icon" role="img" aria-label={label} title={label}><CrmIcon name={icon} /></span>
                </li>
              ))}
              {centers.some(({ permissions }) => settingsPermissions.some((permission) => permissions.includes(permission))) && (
                <li>
                  <Link href={routes.settings} className="crm-nav-icon" aria-label="Sozlamalar" title="Sozlamalar"
                    aria-current={activePath.startsWith(routes.settings) ? "page" : undefined}>
                    <CrmIcon name="settings" />
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </aside>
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
