"use client";

import { useState } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";
import { permissionLabels, type CenterPermission } from "@/constants/enums";
import { useManagement } from "../hooks/use-management";
import type { ManagementMutation } from "../schemas/management";
import type { AccessDirectory } from "../types";
import { Choices, FailureNotice, ManagementForm, TextField, value } from "./form-controls";
import { ListFilter, matchesSearch, matchesStatus, statusFilter, type Filters } from "./list-filter";
import { SidePanel } from "./side-panel";
import { buttonClass, primaryButtonClass } from "./styles";

type Editor =
  | { mode: "createMember" | "attachMember" | "createRole" }
  | { mode: "updateMember" | "updateRole"; id: number };

export function Access({ center, initial, view }: {
  center: number; initial: AccessDirectory; view: "users" | "roles";
}) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  const query = useManagement(center, "access", { ok: true, data: initial });
  if (query.data?.ok === false) return <FailureNotice failure={query.data} />;
  const directory = query.data?.data ?? initial;
  const rolesById = new Map(directory.roles.map((role) => [role.id, role.name]));
  const isUsers = view === "users";
  const members = [directory.owner, ...directory.members].filter((member) => {
    const owner = member.id === directory.owner.id;
    return matchesSearch(filters.search, member.name, member.login, member.phone)
      && matchesStatus(member.is_active, filters.status)
      && (!filters.role || (filters.role === "owner" ? owner : member.role_ids.includes(Number(filters.role))))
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
            <h2 className="text-xl font-bold tracking-tight">{isUsers ? "Foydalanuvchilar" : "Rollar va ruxsatlar"}</h2>
            <ListFilter value={filters} onChange={setFilters} fields={fields}
              placeholder={isUsers ? "Ism, login yoki telefon" : "Rol nomi"} />
          </div>
          <div className="flex flex-wrap gap-2">
            {isUsers && <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "attachMember" })}>Mavjudini biriktirish</button>}
            <button type="button" className={primaryButtonClass} onClick={() => setEditor({ mode: isUsers ? "createMember" : "createRole" })}>
              <CrmIcon name="plus" className="size-4" /> {isUsers ? "Yangi foydalanuvchi" : "Rol yaratish"}
            </button>
          </div>
        </div>

        <div className="crm-settings-records">
          {isUsers ? (
            <>
              {members.length === 0 && <p className="crm-muted py-3 text-sm">Filtrga mos foydalanuvchi topilmadi.</p>}
              <ul className="crm-record-list">
                {members.map((member) => {
                  const owner = member.id === directory.owner.id;
                  const detail = owner ? [member.login] : [member.login, ...member.role_ids.map((id) => rolesById.get(id))];
                  return (
                    <li key={member.id}>
                      <div className="min-w-0">
                        <p className="font-semibold">{member.name}</p>
                        <p className="crm-muted mt-1 text-sm">{detail.filter(Boolean).join(" · ")}</p>
                      </div>
                      <span className="crm-muted text-xs">{owner ? "Markaz egasi" : `${member.branch_ids.length} ta filial`}</span>
                      {!owner && <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "updateMember", id: member.id })}>
                        Ruxsatlarni sozlash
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
      {editor && <AccessEditor key={editor.mode + ("id" in editor ? editor.id : "")} center={center} editor={editor} directory={directory} onClose={() => setEditor(null)} />}
    </>
  );
}

const titles: Record<Editor["mode"], string> = {
  createMember: "Yangi foydalanuvchi",
  attachMember: "Mavjud foydalanuvchini biriktirish",
  updateMember: "Foydalanuvchi ruxsatlari",
  createRole: "Yangi rol",
  updateRole: "Rolni tahrirlash",
};

function AccessEditor({ center, editor, directory, onClose }: { center: number; editor: Editor; directory: AccessDirectory; onClose: () => void }) {
  const isRole = editor.mode === "createRole" || editor.mode === "updateRole";
  const roleId = editor.mode === "updateRole" ? editor.id : null;
  const memberId = editor.mode === "updateMember" ? editor.id : null;
  const role = directory.roles.find((item) => item.id === roleId);
  const member = directory.members.find((item) => item.id === memberId);

  function collect(form: FormData): ManagementMutation {
    const permissions = form.getAll("permissions").map(String) as CenterPermission[];
    if (editor.mode === "createRole") return { operation: editor.mode, input: { name: value(form, "name"), permissions } };
    if (editor.mode === "updateRole") return { operation: editor.mode, id: editor.id, input: { name: value(form, "name"), permissions } };

    const grants = { permissions, role_ids: form.getAll("role_ids").map(Number), branch_ids: form.getAll("branch_ids").map(Number) };
    if (editor.mode === "updateMember") return { operation: editor.mode, id: editor.id, input: grants };
    const login = value(form, "login");
    if (editor.mode === "attachMember") return { operation: editor.mode, input: { ...grants, login } };
    return { operation: editor.mode, input: {
      ...grants, login, name: value(form, "name"), phone: value(form, "phone") || null, password: value(form, "password"),
    } };
  }

  return (
    <SidePanel title={titles[editor.mode]} onClose={onClose}>
      <ManagementForm center={center} collect={collect} onSaved={onClose}>
        {(failure) => (
          <>
            {isRole && <TextField name="name" label="Rol nomi" value={role?.name} failure={failure} required />}
            {editor.mode === "createMember" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField name="name" label="Ism" failure={failure} required />
                <TextField name="login" label="Login" failure={failure} required />
                <TextField name="phone" label="Telefon" type="tel" failure={failure} />
                <TextField name="password" label="Parol" type="password" failure={failure} required />
              </div>
            )}
            {editor.mode === "attachMember" && <TextField name="login" label="Mavjud foydalanuvchi logini" failure={failure} required />}
            {member && <p className="crm-muted text-sm">{member.name} · {member.login}</p>}
            <div className="grid gap-3">
              {!isRole && <Choices name="role_ids" label="Rollar" options={directory.roles.map(({ id, name }) => ({ value: id, label: name }))} selected={member?.role_ids ?? []} failure={failure} />}
              {!isRole && <Choices name="branch_ids" label="Filiallar" options={directory.branches.map(({ id, name }) => ({ value: id, label: name }))} selected={member?.branch_ids ?? []} failure={failure} />}
              <Choices name="permissions" label={isRole ? "Rol ruxsatlari" : "Shaxsiy ruxsatlar"} options={directory.permissions.map((permission) => ({ value: permission, label: permissionLabels[permission] }))} selected={role?.permissions ?? member?.permissions ?? []} failure={failure} />
            </div>
          </>
        )}
      </ManagementForm>
    </SidePanel>
  );
}
