"use client";

import { useId, useState } from "react";
import { permissionLabels, type CenterPermission } from "@/constants/enums";
import { prepareCrmImage } from "@/lib/prepare-crm-image";
import type { ManagementMutation } from "../schemas/management";
import type { AccessDirectory } from "../types";
import { Choices, fieldMessage, ManagementForm, TextField, ToggleField, value } from "./form-controls";
import { EmployeeSelection } from "./employee-selection";
import { SidePanel } from "./side-panel";
import { CrmSelect } from "./selection-controls";
import { buttonClass } from "./styles";

export type EmployeeEdit = { mode: "createMember" } | { mode: "updateMember"; id: number };

const titles: Record<EmployeeEdit["mode"], string> = {
  createMember: "Yangi xodim qo‘shish",
  updateMember: "Xodimni tahrirlash",
};

export function EmployeeAvatar({ name, source }: { name: string; source?: string | null }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  return (
    <span aria-hidden="true" className="crm-fieldset grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl text-sm font-semibold">
      {source ? (
        // The API supplies a validated data URL, so no remote image loader is needed.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={source} alt="" className="size-full object-cover" />
      ) : initials}
    </span>
  );
}

export function EmployeeEditor({ center, editor, directory, onClose }: {
  center: number; editor: EmployeeEdit; directory: AccessDirectory; onClose: () => void;
}) {
  const positionHintId = useId();
  const [avatar, setAvatar] = useState<string | null>();
  const [photoError, setPhotoError] = useState("");
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const creating = editor.mode === "createMember";
  const member = editor.mode === "updateMember" ? directory.members.find(({ id }) => id === editor.id) : undefined;
  const avatarPreview = avatar === undefined ? member?.avatar : avatar;
  const editableCredentials = creating || Boolean(member?.can_manage_credentials);

  async function changePhoto(file: File) {
    setPhotoError("");
    setProcessingPhoto(true);
    try {
      setAvatar(await prepareCrmImage(file, "photo"));
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "Rasmni tayyorlab bo‘lmadi.");
    } finally {
      setProcessingPhoto(false);
    }
  }

  function collect(form: FormData): ManagementMutation {
    const assignments = {
      role_ids: form.getAll("role_ids").map(Number),
      branch_ids: form.getAll("branch_ids").map(Number),
      company_ids: form.getAll("company_ids").map(Number),
      permissions: form.getAll("permissions").map(String) as CenterPermission[],
    };
    const login = value(form, "login").trim().toLowerCase();

    const profile = {
      ...assignments,
      name: value(form, "name"),
      phone: value(form, "phone") || null,
      position_id: Number(value(form, "position_id")) || null,
      hired_at: value(form, "hired_at") || undefined,
      note: value(form, "note") || null,
      is_active: form.has("is_active"),
      avatar,
    };
    const password = value(form, "password");
    if (editor.mode === "updateMember") {
      return { operation: editor.mode, id: editor.id, input: {
        ...profile,
        login: editableCredentials && login !== member?.login ? login : undefined,
        password: editableCredentials && password ? password : undefined,
      } };
    }
    return { operation: editor.mode, input: { ...profile, login, password } };
  }

  return (
    <SidePanel title={titles[editor.mode]} onClose={onClose}>
      <ManagementForm center={center} collect={collect} onSaved={onClose} blocked={processingPhoto}>
        {(failure) => (
          <>
            <fieldset className="crm-fieldset min-w-0 rounded-xl p-3">
              <legend className="px-1 text-sm font-semibold">Xodim ma’lumotlari</legend>
              <div className="grid gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <EmployeeAvatar name={member?.name ?? "Xodim"} source={avatarPreview} />
                  <label className="min-w-0 text-sm">
                    <span className="block">Profil rasmi</span>
                    <input aria-describedby="employee-photo-message" type="file" accept="image/png,image/jpeg,image/webp" disabled={processingPhoto}
                      className="crm-employee-file mt-1 block w-full max-w-xs text-xs"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        event.currentTarget.value = "";
                        if (file) void changePhoto(file);
                      }} />
                  </label>
                  {avatarPreview && <button type="button" className={buttonClass} disabled={processingPhoto} onClick={() => {
                    setPhotoError("");
                    setAvatar(null);
                  }}>Rasmni olib tashlash</button>}
                </div>
                <p id="employee-photo-message" className={photoError || fieldMessage(failure, "avatar") ? "crm-error-text text-xs" : "crm-muted text-xs"} aria-live="polite">
                  {processingPhoto ? "Rasm tayyorlanmoqda…" : photoError || fieldMessage(failure, "avatar") || "PNG, JPEG yoki WebP · 10 MB gacha"}
                </p>
                <TextField name="name" label="Xodimning F.I.Sh." value={member?.name} failure={failure} required />
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField name="phone" label="Telefon" type="tel" value={member?.phone} failure={failure} />
                  <label className="min-w-0 text-sm font-medium">
                    Lavozim
                    <CrmSelect name="position_id" defaultValue={member?.position_id ?? ""} aria-describedby={positionHintId}
                      aria-invalid={Boolean(fieldMessage(failure, "position_id"))} className="mt-1.5">
                      <option value="">{member?.position && !member.position_id ? member.position : "Biriktirilmagan"}</option>
                      {directory.positions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                    </CrmSelect>
                    <span id={positionHintId} className={"mt-1 block text-xs " + (fieldMessage(failure, "position_id") ? "crm-error-text" : "crm-muted")}>
                      {fieldMessage(failure, "position_id") || (directory.positions.length === 0 ? "Sozlamalardagi Lavozimlar bo‘limidan lavozim qo‘shish mumkin." : "Masalan, matematika o‘qituvchisi.")}
                    </span>
                  </label>
                  <TextField name="hired_at" label="Ishga kirgan sana" type="date" value={member?.hired_at} failure={failure} required={Boolean(member?.hired_at)} />
                  <div className="flex items-end pb-2"><ToggleField checked={member?.is_active ?? true} failure={failure} /></div>
                </div>
                <label className="text-sm font-medium">
                  Izoh
                  <textarea name="note" defaultValue={member?.note ?? ""} maxLength={2000} rows={3}
                    className="crm-input mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm" />
                  {fieldMessage(failure, "note") && <span className="crm-error-text mt-1 block text-xs">{fieldMessage(failure, "note")}</span>}
                </label>
              </div>
            </fieldset>

            <fieldset className="crm-fieldset grid min-w-0 gap-4 rounded-xl p-3">
              <legend className="px-1 text-sm font-semibold">Ish joyi</legend>
              <div>
                <p className="crm-muted mb-2 text-xs">Xodim qaysi yuridik tashkilotlarda ishlashini belgilang.</p>
                <EmployeeSelection name="company_ids" label="Kompaniyalar" options={directory.companies.map(({ id, name, is_active }) => ({ id, name: is_active ? name : name + " (nofaol)" }))}
                  initial={member?.company_ids ?? []} failure={failure} />
              </div>
              {directory.branches.length > 0 ? (
                <div className="border-t border-[var(--crm-border)] pt-3">
                  <p className="crm-muted mb-2 text-xs">Xodim qaysi filiallarning ma’lumotlarini ko‘ra olishini belgilang.</p>
                  <EmployeeSelection name="branch_ids" label="Filiallar" options={directory.branches}
                    initial={member?.branch_ids ?? []} failure={failure} />
                </div>
              ) : <p className="crm-muted text-xs">Bu markazda hali filial ochilmagan.</p>}
            </fieldset>
            <div>
              <p className="crm-muted mb-2 text-xs">Rol xodimning tizimdagi ruxsatlarini belgilaydi.</p>
              <EmployeeSelection name="role_ids" label="Rollar" options={directory.roles}
                initial={member?.role_ids.filter((id) => directory.roles.some((role) => role.id === id)) ?? []} failure={failure} />
            </div>

            {editableCredentials && (
              <fieldset className="crm-fieldset grid min-w-0 gap-3 rounded-xl p-3">
                <legend className="px-1 text-sm font-semibold">Kirish ma’lumotlari</legend>
                <TextField name="login" label="Login" value={member?.login} failure={failure} required />
                <TextField name="password" type="password" label={creating ? "Parol" : "Yangi parol (ixtiyoriy)"} failure={failure} required={creating} />
              </fieldset>
            )}
            {member && !editableCredentials && <p className="crm-muted break-words text-sm">Login · {member.login}</p>}

            <details open={member?.permissions.length ? true : undefined}>
              <summary className="mb-2 cursor-pointer text-sm font-semibold">Shaxsiy ruxsatlar</summary>
              <Choices name="permissions" label="Rolga qo‘shimcha ruxsatlar" options={directory.permissions.map((permission) => ({ value: permission, label: permissionLabels[permission] }))} selected={member?.permissions ?? []} failure={failure} />
            </details>
          </>
        )}
      </ManagementForm>
    </SidePanel>
  );
}
