"use client";

import { useState } from "react";
import { permissionLabels, type CenterPermission } from "@/constants/enums";
import type { ManagementMutation } from "../schemas/management";
import type { AccessDirectory } from "../types";
import { Choices, fieldMessage, ManagementForm, TextField, ToggleField, value } from "./form-controls";
import { EmployeeSelection } from "./employee-selection";
import { SidePanel } from "./side-panel";
import { buttonClass } from "./styles";

export type EmployeeEdit = { mode: "createMember" | "attachMember" } | { mode: "updateMember"; id: number };

const titles: Record<EmployeeEdit["mode"], string> = {
  createMember: "Yangi xodim qo‘shish",
  attachMember: "Mavjud xodimni biriktirish",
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
  const [avatar, setAvatar] = useState<string | null>();
  const [photoError, setPhotoError] = useState("");
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const creating = editor.mode === "createMember";
  const attaching = editor.mode === "attachMember";
  const member = editor.mode === "updateMember" ? directory.members.find(({ id }) => id === editor.id) : undefined;
  const avatarPreview = avatar === undefined ? member?.avatar : avatar;
  const editableCredentials = creating || Boolean(member?.can_manage_credentials);

  async function changePhoto(file: File) {
    setPhotoError("");
    setProcessingPhoto(true);
    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
        setPhotoError("10 MB gacha PNG, JPEG yoki WebP rasm tanlang.");
        return;
      }
      const image = await createImageBitmap(file);
      try {
        const scale = Math.min(1, 224 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Image canvas unavailable");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const source = canvas.toDataURL("image/jpeg", 0.75);
        if (source.length > 90000) {
          setPhotoError("Rasm hajmi juda katta. Boshqa rasm tanlang.");
          return;
        }
        setAvatar(source);
      } finally {
        image.close();
      }
    } catch {
      setPhotoError("Rasmni ochib bo‘lmadi. Boshqa fayl tanlang.");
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
    if (editor.mode === "attachMember") return { operation: editor.mode, input: { ...assignments, login } };

    const profile = {
      ...assignments,
      name: value(form, "name"),
      phone: value(form, "phone") || null,
      position: value(form, "position").trim() || undefined,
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
            {!attaching && (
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
                    <TextField name="position" label="Lavozim" value={member?.position ?? "Xodim"} failure={failure} required />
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
            )}

            <EmployeeSelection name="company_ids" label="Kompaniyalar" options={directory.companies.map(({ id, name, is_active }) => ({ id, name: is_active ? name : name + " (nofaol)" }))} initial={member?.company_ids ?? []} failure={failure} />
            <EmployeeSelection name="role_ids" label="Rollar" options={directory.roles} initial={member?.role_ids ?? []} failure={failure} />

            {(attaching || editableCredentials) && (
              <fieldset className="crm-fieldset grid min-w-0 gap-3 rounded-xl p-3">
                <legend className="px-1 text-sm font-semibold">Kirish ma’lumotlari</legend>
                <TextField name="login" label={attaching ? "Mavjud xodim logini" : "Login"} value={member?.login} failure={failure} required />
                {!attaching && <TextField name="password" type="password" label={creating ? "Parol" : "Yangi parol (ixtiyoriy)"} failure={failure} required={creating} />}
              </fieldset>
            )}
            {member && !editableCredentials && <p className="crm-muted break-words text-sm">Login · {member.login}</p>}

            <Choices name="branch_ids" label="Filiallar" options={directory.branches.map(({ id, name }) => ({ value: id, label: name }))} selected={member?.branch_ids ?? []} failure={failure} />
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
