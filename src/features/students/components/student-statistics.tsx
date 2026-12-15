"use client";

import { Archive, BookOpenCheck, CirclePause, GraduationCap, UserRoundCheck, Users } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { FailureNotice } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import type { Outcome } from "@/features/management/types";
import { StudentStatus, statusLabels } from "../enums";
import { useStudentStatistics } from "../hooks/use-students";
import type { Options, Statistics } from "../types";

export function StudentStatistics({ center, options, initial }: { center: number; options: Options; initial: Outcome<{ data: Statistics }> }) {
  const [branch, setBranch] = useState(0);
  const query = useStudentStatistics(center, branch ? { branch_id: branch } : {}, branch ? undefined : initial);
  const stats = query.data?.ok ? query.data.data.data : undefined;
  const total = stats ? Object.values(stats.statuses).reduce((sum, count) => sum + Number(count), 0) : 0;
  const rows = options.branches.filter(({ id }) => !branch || branch === id);
  const metrics = stats ? [
    { label: "Bazadagi o‘quvchilar", count: total, icon: Users },
    { label: statusLabels.active, count: stats.statuses[StudentStatus.Active] ?? 0, icon: UserRoundCheck },
    { label: statusLabels.paused, count: stats.statuses[StudentStatus.Paused] ?? 0, icon: CirclePause },
    { label: statusLabels.completed, count: stats.statuses[StudentStatus.Completed] ?? 0, icon: GraduationCap },
    { label: "Arxivda", count: stats.archived, icon: Archive },
    { label: "Guruhsiz", count: stats.unassigned, icon: BookOpenCheck },
  ] : [];
  return (
    <div className="grid gap-4">
      <section className="crm-panel">
        <header className="crm-settings-toolbar">
          <h2 className="text-xl font-bold">O‘quvchilar statistikasi</h2>
          <label className="crm-filter-field sm:min-w-48">
            Filial
            <CrmSelect value={branch} onChange={(event) => setBranch(Number(event.target.value))}>
              <option value={0}>Barcha filiallar</option>
              {options.branches.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </CrmSelect>
          </label>
        </header>
        <div className="crm-settings-records">
          {query.data?.ok === false && <FailureNotice failure={query.data} />}
          {query.isPending && <p className="crm-muted" role="status">Yuklanmoqda…</p>}
          {query.isError && <p role="alert" className="crm-error-text">Statistika yuklanmadi.</p>}
          {stats && <dl className="crm-student-metrics">{metrics.map(({ label, count, icon: Icon }) => (
            <div key={label} className="crm-detail-profile">
              <span className="crm-company-symbol"><Icon size={19} aria-hidden /></span>
              <div><dt className="crm-muted text-xs">{label}</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{count}</dd></div>
            </div>
          ))}</dl>}
        </div>
      </section>
      {stats && <section className="crm-panel">
        <header className="crm-settings-toolbar"><h2 className="text-lg font-bold">Filiallar bo‘yicha</h2></header>
        <div className="crm-settings-records">
          {rows.length ? <ul className="grid gap-4">{rows.map(({ id, name }) => {
            const count = Number(stats.branches[id] ?? 0);
            return <li key={id}>
              <div className="mb-1 flex justify-between gap-3 text-sm"><span>{name}</span><strong>{count}</strong></div>
              <div className="crm-student-chart-track" aria-hidden="true"><span style={{ width: (total ? Math.min(100, count / total * 100) : 0) + "%" }} /></div>
            </li>;
          })}</ul> : <EmptyState icon="building" details="Ko‘rinadigan filiallar yo‘q." />}
        </div>
      </section>}
    </div>
  );
}
