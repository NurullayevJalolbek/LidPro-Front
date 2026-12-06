"use client";

import { useState } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";
import { permissionLabels, type CenterPermission } from "@/constants/enums";
import { useManagement } from "../hooks/use-management";
import type { ManagementMutation } from "../schemas/management";
import type { AccessDirectory } from "../types";
import { Choices, FailureNotice, ManagementForm, TextField, value } from "./form-controls";
import { ListFilter, matchesSearch, matchesStatus, statusFilter, type Filters } from "./list-filter";
import { EmployeeAvatar, EmployeeEditor, type EmployeeEdit } from "./employee-editor";
import { SidePanel } from "./side-panel";
import { buttonClass, primaryButtonClass } from "./styles";

type RoleEditor = { mode: "createRole" } | { mode: "updateRole"; id: number };
type Editor = EmployeeEdit | RoleEditor;

export function Access({ center, initial, view }: {
  center: number; initial: AccessDirectory; view: "users" | "roles";
}) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  const query = useManagement(center, "access", { ok: true, data: initial });
  if (query.data?.ok === false) return <FailureNotice failure={query.data} />;
  const directory = query.data?.data ?? initial;
  const rolesById = new Map(directory.roles.map((role) => [role.id, role.name]));
  const companiesById = new Map(directory.companies.map((company) => [company.id, company.name]));
  const closeEditor = () => setEditor(null);
  const isUsers = view === "users";
  const members = [directory.owner, ...directory.members].filter((member) => {
    const owner = member.id === directory.owner.id;
    return matchesSearch(filters.search, member.name, member.login, member.phone, member.position)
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

  return (
    <>
      <section className="crm-panel crm-settings-table">
        <div className="crm-settings-toolbar">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight">{isUsers ? "Xodimlar" : "Rollar va ruxsatlar"}</h2>
            <ListFilter value={filters} onChange={setFilters} fields={fields}
              placeholder={isUsers ? "Ism, lavozim, login yoki telefon" : "Rol nomi"} />
          </div>
          <div className="flex flex-wrap gap-2">
            {isUsers && <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "attachMember" })}>Mavjudini biriktirish</button>}
            <button type="button" className={primaryButtonClass} onClick={() => setEditor({ mode: isUsers ? "createMember" : "createRole" })}>
              <CrmIcon name="plus" className="size-4" /> {isUsers ? "Yangi xodim" : "Rol yaratish"}
            </button>
          </div>
        </div>

        <div className="crm-settings-records">
          {isUsers ? (
            <>
              {members.length === 0 && <p className="crm-muted py-3 text-sm">Filtrga mos xodim topilmadi.</p>}
              <ul className="crm-record-list">
                {members.map((member) => {
                  const owner = member.id === directory.owner.id;
                  const detail = [member.position, member.login, member.phone].filter(Boolean).join(" · ");
                  const assignments = [...member.role_ids.map((id) => rolesById.get(id)),
                    ...member.company_ids.map((id) => companiesById.get(id))].filter(Boolean).join(" · ");
                  return (
                    <li key={member.id}>
                      <div className="flex min-w-0 items-center gap-3">
                        <EmployeeAvatar name={member.name} source={member.avatar} />
                        <div className="min-w-0">
                          <p className="break-words font-semibold">{member.name}</p>
                          <p className="crm-muted mt-1 break-words text-sm">{detail}</p>
                          <p className="crm-muted mt-1 break-words text-xs">{owner ? "Markaz egasi" : assignments || "Rol va kompaniya biriktirilmagan"}</p>
                        </div>
                      </div>
                      <div className="crm-muted grid gap-1 text-xs">
                        <span className="font-semibold">{member.is_active ? "Faol" : "Nofaol"}</span>
                        {!owner && <span>{member.branch_ids.length} ta filial</span>}
                      </div>
                      {!owner && <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "updateMember", id: member.id })}>
                        Tahrirlash
                      </button>}
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <>
              {roles.length === 0 && <p className="crm-muted py-3 text-sm">{directory.roles.length ? "Filtrga mos rol topilmadi." : "Bu markazda hali rol yaratilmagan."}</p>}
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
