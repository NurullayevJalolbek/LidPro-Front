"use client";

import { useManagement } from "../hooks/use-management";
import type { Center } from "../types";
import { FailureNotice, ManagementForm, TextField, ToggleField, value } from "./form-controls";

export function CenterSettings({ initial, canEdit, isOwner }: { initial: Center; canEdit: boolean; isOwner: boolean }) {
  const query = useManagement(initial.id, "center", { ok: true, data: initial });
  const result = query.data;
  if (result?.ok === false) return <FailureNotice failure={result} />;
  const center = result?.data ?? initial;

  return (
    <section className="crm-panel crm-settings-table">
      <div className="crm-settings-toolbar">
        <h2 className="text-xl font-bold tracking-tight">O‘quv markazi</h2>
        <span className="crm-status" data-active={center.is_active}>{center.is_active ? "Faol" : "Nofaol"}</span>
      </div>
      <div className="crm-settings-records">
      {canEdit ? (
        <ManagementForm center={center.id} collect={(form) => ({
          operation: "updateCenter",
          input: { name: value(form, "name"), phone: value(form, "phone") || null,
            ...(isOwner ? { is_active: form.has("is_active") } : {}) },
        })}>
          {(failure) => (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField name="name" label="Markaz nomi" value={center.name} failure={failure} required />
                <TextField name="phone" label="Telefon" value={center.phone} type="tel" failure={failure} />
              </div>
              {isOwner && <ToggleField checked={center.is_active} failure={failure} />}
            </>
          )}
        </ManagementForm>
      ) : (
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="crm-muted">Markaz nomi</dt><dd className="mt-1 font-semibold">{center.name}</dd></div>
          <div><dt className="crm-muted">Telefon</dt><dd className="mt-1 font-semibold">{center.phone ?? "—"}</dd></div>
        </dl>
      )}
      </div>
    </section>
  );
}
