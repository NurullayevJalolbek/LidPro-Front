"use client";

import { useState } from "react";
import { permissionLabels, type CenterPermission } from "@/constants/enums";
import { useManagement } from "../hooks/use-management";
import type { ManagementMutation } from "../schemas/management";
import type { AccessDirectory } from "../types";
import { Choices, FailureNotice, ManagementForm, TextField, value } from "./form-controls";
import { buttonClass } from "./styles";

type Editor =
  | { mode: "createMember" | "attachMember" | "createRole" }
  | { mode: "updateMember" | "updateRole"; id: number };

export function Access({ center, initial }: { center: number; initial: AccessDirectory }) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const query = useManagement(center, "access", { ok: true, data: initial });
  if (query.data?.ok === false) return <FailureNotice failure={query.data} />;
  const directory = query.data?.data ?? initial;
  const rolesById = new Map(directory.roles.map((role) => [role.id, role.name]));

  return (
    <>
      <section className="crm-panel crm-insight">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Foydalanuvchilar</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "createMember" })}>Yangi foydalanuvchi</button>
            <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "attachMember" })}>Mavjudini biriktirish</button>
          </div>
        </div>
        <ul className="crm-record-list">
          <li>
            <div><p className="font-semibold">{directory.owner.name}</p><p className="crm-muted text-sm">{directory.owner.login}</p></div>
            <span className="crm-muted text-xs">Markaz egasi</span>
          </li>
          {directory.members.map((member) => (
            <li key={member.id}>
              <div className="min-w-0">
                <p className="font-semibold">{member.name}</p>
                <p className="crm-muted text-sm">{[member.login, ...member.role_ids.map((id) => rolesById.get(id))].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="crm-muted text-xs">{member.branch_ids.length} ta filial</span>
              <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "updateMember", id: member.id })}>Ruxsatlarni sozlash</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="crm-panel crm-insight">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Rollar va ruxsatlar</h2>
          <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "createRole" })}>Rol yaratish</button>
        </div>
        {directory.roles.length === 0 && <p className="crm-muted text-sm">Bu markazda hali rol yaratilmagan.</p>}
        <ul className="crm-record-list">
          {directory.roles.map((role) => (
            <li key={role.id}>
              <div className="min-w-0">
                <p className="font-semibold">{role.name}</p>
                <p className="crm-muted text-sm">{role.permissions.map((permission) => permissionLabels[permission]).join(" · ") || "Ruxsat berilmagan"}</p>
              </div>
              <button type="button" className={buttonClass} onClick={() => setEditor({ mode: "updateRole", id: role.id })}>Tahrirlash</button>
            </li>
          ))}
        </ul>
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
    <section className="crm-panel crm-insight">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{titles[editor.mode]}</h2>
        <button type="button" className={buttonClass} onClick={onClose}>Bekor qilish</button>
      </div>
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
            <div className="grid gap-3 lg:grid-cols-3">
              {!isRole && <Choices name="role_ids" label="Rollar" options={directory.roles.map(({ id, name }) => ({ value: id, label: name }))} selected={member?.role_ids ?? []} failure={failure} />}
              {!isRole && <Choices name="branch_ids" label="Filiallar" options={directory.branches.map(({ id, name }) => ({ value: id, label: name }))} selected={member?.branch_ids ?? []} failure={failure} />}
              <Choices name="permissions" label={isRole ? "Rol ruxsatlari" : "Shaxsiy ruxsatlar"} options={directory.permissions.map((permission) => ({ value: permission, label: permissionLabels[permission] }))} selected={role?.permissions ?? member?.permissions ?? []} failure={failure} />
            </div>
          </>
        )}
      </ManagementForm>
    </section>
  );
}
