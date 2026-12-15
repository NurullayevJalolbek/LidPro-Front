"use client";

import Link from "next/link";
import { Archive, ChevronLeft, ChevronRight, Plus, RefreshCw, RotateCcw, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusToast, type StatusNotice } from "@/components/ui/status-toast";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { FailureNotice } from "@/features/management/components/form-controls";
import { RecordAction } from "@/features/management/components/record-action";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import type { Outcome } from "@/features/management/types";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { formatDate, formatDateTime } from "@/lib/utils";
import { statusLabels } from "../enums";
import { useSaveStudent, useStudentOptions, useStudents } from "../hooks/use-students";
import type { Filters } from "../schemas";
import type { Options, Student, StudentPageData } from "../types";
import { StudentAssignment } from "./student-assignment";
import { fullName } from "./student-fields";
import { StudentFilters } from "./student-filters";
import { StudentProfile } from "./student-profile";
import { StudentWorkbooks } from "./student-workbooks";

type Panel = { mode: "view" | "edit"; id: number } | { mode: "new" } | { mode: "assign"; student?: Student };

export function StudentList({ center, permissions, initial, initialOptions, view, initialFilters }: {
  center: number; permissions: CenterPermission[]; initial: Outcome<StudentPageData>; initialOptions: Outcome<{ data: Options }>;
  view: "base" | "archive" | "assignment"; initialFilters: Filters;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Student | null>(null);
  const [notice, setNotice] = useState<StatusNotice>();
  const archived = view === "archive";
  const assignment = view === "assignment";
  const query = useStudents(center, filters, filters === initialFilters ? initial : undefined);
  const optionsQuery = useStudentOptions(center, initialOptions);
  const options = optionsQuery.data?.ok ? optionsQuery.data.data.data : { branches: [], groups: [], regions: [] };
  const save = useSaveStudent(center);
  const offline = useNetworkStatus().status === "offline";
  const canManage = permissions.includes(CenterPermission.EditStudents);
  const canAssign = permissions.includes(CenterPermission.AssignStudents);
  const canDocuments = permissions.includes(CenterPermission.StudentDocuments);
  const result = query.data?.ok ? query.data.data : undefined;
  const lastPage = result?.meta.last_page;
  const firstRow = result?.meta.from ?? 1;
  const page = filters.page ?? 1;

  useEffect(() => {
    if (lastPage !== undefined && page > lastPage) setFilters((previous) => ({ ...previous, page: lastPage }));
  }, [lastPage, page]);

  function apply(next: Filters) {
    setFilters({ ...next, page: 1, per_page: filters.per_page, ...(archived ? { archived: "1" as const } : {}) });
  }

  async function archive(student: Student) {
    if (save.isPending || offline || !navigator.onLine) return;
    try {
      const result = await save.mutateAsync({ kind: archived ? "restore" : "archive", id: student.id });
      if (result.ok) {
        setArchiveTarget(null);
        setNotice({ tone: "success", title: archived ? "Arxivdan qaytarildi" : "Arxivlandi", message: fullName(student) });
      } else {
        setNotice({ tone: "error", title: "Amal bajarilmadi", message: result.message });
        setArchiveTarget(null);
      }
    } catch {
      setNotice({ tone: "error", title: "Amal bajarilmadi", message: "Server bilan aloqa o‘rnatilmadi." });
      setArchiveTarget(null);
    }
  }

  const filtered = Object.keys(filters).some((key) => !["page", "per_page", "archived"].includes(key));
  const title = archived ? "Arxivdagi o‘quvchilar" : assignment ? "O‘quvchilarni biriktirish" : "O‘quvchilar bazasi";

  return (
    <>
      <section className="crm-panel min-w-0">
        <header className="crm-settings-toolbar">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <StudentFilters filters={filters} options={options} onChange={apply} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {assignment ? (canAssign && <button type="button" className={primaryButtonClass} onClick={() => setPanel({ mode: "assign" })}
              disabled={!options.branches.length}><Plus size={16} aria-hidden /> Yangi guruh</button>)
              : <>
                <Link className={buttonClass} href={routes.students + (archived ? "" : "/archive") + "?center=" + center}>
                  {archived ? <ChevronLeft size={16} aria-hidden /> : <Archive size={16} aria-hidden />}
                  {archived ? "Bazaga qaytish" : "Arxiv"}
                </Link>
                {permissions.includes(CenterPermission.StudentWorkbook) && <StudentWorkbooks center={center} filters={filters} archived={archived} />}
                {!archived && canManage && <button type="button" className={primaryButtonClass} onClick={() => setPanel({ mode: "new" })}
                  disabled={!options.branches.length}><Plus size={16} aria-hidden /> Yangi o‘quvchi</button>}
              </>}
            <button type="button" className={buttonClass} title="Yangilash" aria-label="Ro‘yxatni yangilash" disabled={query.isFetching}
              onClick={() => { void query.refetch(); void optionsQuery.refetch(); }}><RefreshCw size={17} aria-hidden /></button>
          </div>
        </header>
        <div className="crm-settings-records">
          {optionsQuery.data?.ok === false && <FailureNotice failure={optionsQuery.data} />}
          {query.data?.ok === false && <FailureNotice failure={query.data} />}
          {query.isError && <p className="crm-error-text text-sm" role="alert">Ro‘yxat yuklanmadi.</p>}
          {query.isPending && <p role="status" className="crm-muted">Yuklanmoqda…</p>}
          {result && (result.data.length ? (
            <div className="crm-employee-table-scroll" role="region" aria-label={title} tabIndex={0}>
              <table className="crm-employee-table crm-student-table">
                <thead><tr>
                  <th scope="col" className="crm-table-number" aria-label="Tartib raqami">#</th>
                  {["F.I.Sh.", "Tug‘ilgan sana", "Telefon", "Filial va guruh", "Qabul yili", "Ota-ona / vasiy", "Hudud", "Holati", archived ? "Arxivlangan sana" : "Yaratilgan sana", "Amallar"]
                    .map((heading) => <th key={heading} scope="col">{heading}</th>)}
                </tr></thead>
                <tbody>{result.data.map((student, index) => (
                  <tr key={student.id}>
                    <td className="crm-table-number">{firstRow + index}</td>
                    <th scope="row"><span className="block">{fullName(student)}</span><span className="crm-muted text-xs">#{student.id}</span></th>
                    <td>{student.birth_date ? formatDate(student.birth_date, "numeric") : "—"}</td>
                    <td>{student.phone ?? "—"}</td>
                    <td>{student.branch_name ?? "—"}<span className="crm-muted block text-xs">{student.group_name ?? "Guruhsiz"}</span></td>
                    <td>{student.admission_year ?? "—"}</td>
                    <td>{student.guardian_name ?? "—"}</td>
                    <td>{[student.region_name, student.locality_name].filter(Boolean).join(", ") || "—"}</td>
                    <td><span className="crm-student-status" data-status={archived ? "archived" : student.status}>{archived ? "Arxivda" : statusLabels[student.status]}</span></td>
                    <td className="whitespace-nowrap">{formatDateTime(student.archived_at ?? student.created_at)}</td>
                    <td><div className="flex items-center gap-1.5">
                      <RecordAction action="view" name={fullName(student)} onClick={() => setPanel({ mode: "view", id: student.id })} />
                      {assignment && canAssign && <button type="button" className="crm-employee-icon" title="Biriktirish"
                        aria-label={fullName(student) + " — guruhga biriktirish"} onClick={() => setPanel({ mode: "assign", student })}><UsersRound size={16} aria-hidden /></button>}
                      {!assignment && canManage && <>
                        {!archived && <RecordAction action="edit" name={fullName(student)} onClick={() => setPanel({ mode: "edit", id: student.id })} />}
                        <button type="button" className="crm-employee-icon" disabled={offline || save.isPending}
                          aria-label={fullName(student) + (archived ? " — arxivdan qaytarish" : " — arxivlash")}
                          title={archived ? "Arxivdan qaytarish" : "Arxivlash"}
                          onClick={() => { if (archived) void archive(student); else setArchiveTarget(student); }}>
                          {archived ? <RotateCcw size={16} aria-hidden /> : <Archive size={16} aria-hidden />}
                        </button>
                      </>}
                    </div></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <EmptyState icon="students" filtered={filtered} details={archived ? "Bu ish maydonida arxivlangan o‘quvchilar yo‘q." : "Tanlangan ro‘yxat bo‘sh."}
            action={filtered ? <button type="button" className={buttonClass} onClick={() => apply({})}>Filtrni tozalash</button> : undefined} />)}
          {result && (
            <footer className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="crm-muted text-sm">{result.meta.from ?? 0}–{result.meta.to ?? 0} / Jami {result.meta.total}</p>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <form className="flex items-center gap-2" onSubmit={(event) => {
                  event.preventDefault();
                  const size = Number(new FormData(event.currentTarget).get("per_page"));
                  if (Number.isInteger(size) && size >= 1 && size <= 100) setFilters((previous) => ({ ...previous, page: 1, per_page: size }));
                }}>
                  <label className="flex items-center gap-2 text-sm">Har sahifada
                    <input key={filters.per_page} name="per_page" type="number" min={1} max={100} required defaultValue={filters.per_page ?? 20}
                      className="crm-input w-20 rounded-lg px-2 py-1.5" />
                  </label>
                  <button type="submit" className={buttonClass}>Qo‘llash</button>
                </form>
                <button type="button" className="crm-employee-icon" aria-label="Oldingi sahifa" disabled={page <= 1} onClick={() => setFilters({ ...filters, page: page - 1 })}><ChevronLeft size={16} aria-hidden /></button>
                <span className="crm-muted text-sm tabular-nums" aria-live="polite">{page} / {result.meta.last_page}</span>
                <button type="button" className="crm-employee-icon" aria-label="Keyingi sahifa" disabled={page >= result.meta.last_page} onClick={() => setFilters({ ...filters, page: page + 1 })}><ChevronRight size={16} aria-hidden /></button>
              </div>
            </footer>
          )}
        </div>
      </section>
      {panel && (panel.mode === "assign" ? <StudentAssignment center={center} student={panel.student} options={options} onClose={() => setPanel(null)} />
        : <StudentProfile center={center} mode={panel.mode} id={"id" in panel ? panel.id : undefined} options={options} canDocuments={canDocuments} onClose={() => setPanel(null)} />)}
      {archiveTarget && <ConfirmDialog title="O‘quvchini arxivlash" variant="archive" pending={save.isPending} blocked={offline}
        onCancel={() => setArchiveTarget(null)} onConfirm={() => void archive(archiveTarget)}>
        <p>{fullName(archiveTarget)} arxivga o‘tadi. Uni keyin qaytarish mumkin.</p>
      </ConfirmDialog>}
      {notice && <StatusToast notice={notice} onDismiss={() => setNotice(undefined)} />}
    </>
  );
}
