"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StatusToast, type StatusNotice } from "@/components/ui/status-toast";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { CrmIcon } from "@/components/ui/crm-icon";
import { permissionLabels, type CenterPermission } from "@/constants/enums";
import { useManagement, useManagementSave } from "../hooks/use-management";
import type { ManagementMutation } from "../schemas/management";
import type { AccessDirectory, Member } from "../types";
import { Choices, FailureNotice, ManagementForm, TextField, value } from "./form-controls";
import { ListFilter, matchesSearch, matchesStatus, statusFilter, type Filters } from "./list-filter";
import { EmployeeEditor, type EmployeeEdit } from "./employee-editor";
import { EmployeeDetail } from "./employee-detail";
import { CountBadge } from "./settings-count";
import { EmployeeTable } from "./employee-table";
import { SidePanel } from "./side-panel";
import { buttonClass, primaryButtonClass } from "./styles";

type RoleEditor = { mode: "createRole" } | { mode: "updateRole"; id: number };
type Editor = EmployeeEdit | RoleEditor;

export function Access({ center, initial, view }: {
  center: number; initial: AccessDirectory; view: "users" | "roles";
}) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [removal, setRemoval] = useState<Member | null>(null);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const refreshButton = useRef<HTMLButtonElement>(null);
  const dismissNotice = useCallback(() => setNotice(null), []);
  const remove = useManagementSave(center);
  const offline = useNetworkStatus().status === "offline";
  const [filters, setFilters] = useState<Filters>({});
  const query = useManagement(center, "access", { ok: true, data: initial });
  if (query.data?.ok === false && view === "roles") return <FailureNotice failure={query.data} />;
  const directory = query.data?.ok ? query.data.data : initial;
  const rolesById = new Map(directory.roles.map((role) => [role.id, role.name]));
  const companiesById = new Map(directory.companies.map((company) => [company.id, company.name]));
  const closeEditor = () => setEditor(null);
  const isUsers = view === "users";
  const detail = detailId === directory.owner.id ? directory.owner : directory.members.find(({ id }) => id === detailId);
  const members = [directory.owner, ...directory.members].filter((member) => {
    const owner = member.id === directory.owner.id;
    return matchesSearch(filters.search, member.name, member.login, member.phone, member.position,
      ...member.company_ids.map((id) => companiesById.get(id) ?? null),
      ...member.role_ids.map((id) => rolesById.get(id) ?? null), owner ? "Markaz egasi" : null)
      && matchesStatus(member.is_active, filters.status)
      && (!filters.role || (filters.role === "owner" ? owner : member.role_ids.includes(Number(filters.role))))
      && (!filters.company || member.company_ids.includes(Number(filters.company)))
      && (!filters.branch || owner || member.branch_ids.includes(Number(filters.branch)));
  });
  const roles = directory.roles.filter((role) =>
    matchesSearch(filters.search, role.name)
    && (!filters.permission || role.permissions.some((permission) => permission === filters.permission)));

  const fields = isUsers ? [
    statusFilter,
    { name: "role", label: "Rol", options: [
      { value: "owner", label: "Markaz egasi" },
      ...directory.roles.map(({ id, name }) => ({ value: String(id), label: name })),
    ] },
    { name: "company", label: "Kompaniya", options: directory.companies.map(({ id, name }) => ({ value: String(id), label: name })) },
    { name: "branch", label: "Filial", options: directory.branches.map(({ id, name }) => ({ value: String(id), label: name })) },
  ] : [{
    name: "permission", label: "Ruxsat",
    options: directory.permissions.map((permission) => ({ value: permission, label: permissionLabels[permission] })),
  }];

  function confirmRemoval() {
    if (!removal || remove.isPending || offline || !navigator.onLine) return;

    const employee = removal;
    remove.mutate({ operation: "deleteMember", id: employee.id }, {
      onSuccess(result) {
        setRemoval(null);
        if (result.ok) {
          setNotice({ tone: "success", title: "Muvaffaqiyatli", message: `${employee.name} ro‘yxatdan o‘chirildi.` });
          requestAnimationFrame(() => refreshButton.current?.focus());
        } else if (result.status === 404) {
          setNotice({ tone: "warning", title: "Xodim topilmadi", message: "Xodim ro‘yxatda mavjud emas. Ro‘yxatni yangilang." });
        } else {
          setNotice({ tone: "error", title: "Xodimni o‘chirib bo‘lmadi", message: result.message });
        }
      },
      onError() {
        setRemoval(null);
        setNotice({ tone: "error", title: "Xodimni o‘chirib bo‘lmadi", message: "Server bilan aloqa o‘rnatilmadi. Qayta urinib ko‘ring." });
      },
    });
  }

  return (
    <>
      <section className="crm-panel crm-settings-table">
        <div className="crm-settings-toolbar">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="inline-flex items-center gap-2 text-xl font-bold tracking-tight">
              {isUsers ? "Xodimlar" : "Rollar va ruxsatlar"}
              {isUsers && query.data?.ok && <CountBadge count={directory.members.length} kind="members" />}
            </h2>
            <ListFilter value={filters} onChange={setFilters} fields={fields}
              placeholder={isUsers ? "F.I.Sh., login, telefon, kompaniya yoki rol" : "Rol nomi"} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={query.data?.ok === false} className={primaryButtonClass} onClick={() => setEditor({ mode: isUsers ? "createMember" : "createRole" })}>
              <CrmIcon name="plus" className="size-4" /> {isUsers ? "Yangi xodim" : "Rol yaratish"}
            </button>
            {isUsers && <button ref={refreshButton} type="button" className={`${buttonClass} crm-employee-refresh`} aria-label="Ro‘yxatni yangilash"
              title="Ro‘yxatni yangilash" disabled={query.isFetching} onClick={() => void query.refetch()}>
              <RefreshCw size={17} aria-hidden="true" className={query.isFetching ? "motion-safe:animate-spin" : undefined} />
            </button>}
          </div>
        </div>

        <div className="crm-settings-records">
          {isUsers ? (
            query.data?.ok === false ? <FailureNotice failure={query.data} /> : members.length ? (
                <EmployeeTable members={members} ownerId={directory.owner.id} companies={companiesById} roles={rolesById}
                  onView={(member) => setDetailId(member.id)} onEdit={(id) => setEditor({ mode: "updateMember", id })} onRemove={setRemoval} />
              ) : (
                <EmptyState icon="students" filtered details="Filtrga mos xodim topilmadi."
                  action={<button className={buttonClass} type="button" onClick={() => setFilters({})}>Filtrni tozalash</button>} />
              )
          ) : (
            <>
              {roles.length === 0 && <EmptyState icon="team" filtered={directory.roles.length > 0}
                details={directory.roles.length ? "Filtrga mos rol topilmadi." : "Bu markazda hali rol yaratilmagan."}
                action={directory.roles.length ? <button className={buttonClass} type="button" onClick={() => setFilters({})}>Filtrni tozalash</button> : undefined} />}
              <ul className="crm-record-list">
                {roles.map((role) => (
                  <li key={role.id}>
                    <div className="min-w-0">
                      <p className="font-semibold">{role.name}</p>
                      <p className="crm-muted mt-1 text-sm">{role.permissions.map((permission) => permissionLabels[permission]).join(" · ") || "Ruxsat berilmagan"}</p>
                    </div>
                    <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "updateRole", id: role.id })}>Tahrirlash</button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
      {detail && query.data?.ok && <EmployeeDetail key={detail.id} member={detail} directory={directory}
        onClose={() => setDetailId(null)} />}
      {removal && (
        <ConfirmDialog title="Xodimni o‘chirishni tasdiqlang" pending={remove.isPending} blocked={offline}
          onCancel={() => setRemoval(null)} onConfirm={confirmRemoval}>
          <p><strong>{removal.name}</strong> xodimini haqiqatan ham o‘chirishga rozimisiz?</p>
          <p>Xodim shu markaz ro‘yxatidan va kirish ruxsatlaridan olib tashlanadi.</p>
        </ConfirmDialog>
      )}
      {notice && <StatusToast notice={notice} onDismiss={dismissNotice} />}
      {editor && (editor.mode === "createRole" || editor.mode === "updateRole"
        ? <RoleEditorPanel key={editor.mode === "updateRole" ? editor.id : "new-role"} center={center} editor={editor} directory={directory} onClose={closeEditor} />
        : <EmployeeEditor key={editor.mode === "updateMember" ? editor.id : editor.mode} center={center} editor={editor} directory={directory} onClose={closeEditor} />)}
    </>
  );
}

function RoleEditorPanel({ center, editor, directory, onClose }: { center: number; editor: RoleEditor; directory: AccessDirectory; onClose: () => void }) {
  const role = editor.mode === "updateRole" ? directory.roles.find((item) => item.id === editor.id) : undefined;

  function collect(form: FormData): ManagementMutation {
    const input = { name: value(form, "name"), permissions: form.getAll("permissions").map(String) as CenterPermission[] };
    return editor.mode === "updateRole" ? { operation: editor.mode, id: editor.id, input } : { operation: editor.mode, input };
  }

  return (
    <SidePanel title={role ? "Rolni tahrirlash" : "Yangi rol"} onClose={onClose}>
      <ManagementForm center={center} collect={collect} onSaved={onClose}>
        {(failure) => (
          <>
            <TextField name="name" label="Rol nomi" value={role?.name} failure={failure} required />
            <Choices name="permissions" label="Rol ruxsatlari" options={directory.permissions.map((permission) => ({ value: permission, label: permissionLabels[permission] }))} selected={role?.permissions ?? []} failure={failure} />
          </>
        )}
      </ManagementForm>
    </SidePanel>
  );
}
