import Link from "next/link";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/layouts/crm-shell";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { getCurrentUser } from "@/features/auth/api/session";
import { getCenters } from "@/features/management/api/client";
import { FailureNotice } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { buttonClass } from "@/features/management/components/styles";
import { getStudentList, getStudentOptions, getStudentStatistics } from "../api/client";
import { studentSections } from "../enums";
import type { Filters } from "../schemas";
import type { StudentView } from "../types";
import { StudentList } from "./student-list";
import { StudentStatistics } from "./student-statistics";
import "@/features/management/components/management.css";
import "./students.css";

export async function StudentPage({ view, selected }: { view: StudentView; selected?: string }) {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);
  const centers = await getCenters();
  const data = centers.ok ? centers.data : [];
  const sections = data.filter((entry) => entry.permissions.includes(CenterPermission.ViewStudents));
  const chosen = selected === undefined ? sections[0] : sections.find((entry) => String(entry.id) === selected);
  const path = view === "base" ? routes.students : routes.students + "/" + view;
  const filters: Filters = view === "archive" ? { archived: "1" } : {};

  const content = async () => {
    if (!centers.ok) return <FailureNotice failure={centers} />;
    if (!chosen) return <FailureNotice failure={{ ok: false, status: 403, message: "Bu ish maydonining o‘quvchilariga kirish ruxsatingiz yo‘q." }} />;
    if (view === "statistics") {
      const [options, stats] = await Promise.all([getStudentOptions(chosen.id), getStudentStatistics(chosen.id, {})]);
      return options.ok ? <StudentStatistics key={chosen.id} center={chosen.id} options={options.data.data} initial={stats} /> : <FailureNotice failure={options} />;
    }
    const [options, list] = await Promise.all([getStudentOptions(chosen.id), getStudentList(chosen.id, filters)]);
    return <StudentList key={chosen.id + "-" + view} center={chosen.id} permissions={chosen.permissions} view={view}
      initial={list} initialOptions={options} initialFilters={filters} />;
  };

  return (
    <CrmShell user={user} centers={data} activeCenter={chosen?.id} activePath={path} title="O‘quvchilar">
      <main className="crm-content mx-auto grid max-w-[1440px] gap-4">
        {chosen && <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="O‘quvchilar sahifalari" className="crm-company-tabs !mb-0">
            {studentSections.map((section) => <Link key={section.path} href={section.path + "?center=" + chosen.id}
              aria-current={path === section.path || (view === "archive" && section.path === routes.students) ? "page" : undefined}>{section.label}</Link>)}
          </nav>
          {sections.length > 1 && <form method="get" action={path} className="flex items-end gap-2">
            <label className="crm-filter-field">Ish maydoni
              <CrmSelect name="center" defaultValue={chosen.id}>{sections.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</CrmSelect>
            </label>
            <button className={buttonClass} type="submit">Tanlash</button>
          </form>}
        </div>}
        {await content()}
      </main>
    </CrmShell>
  );
}
