"use client";

import { useState } from "react";
import { useManagement } from "../hooks/use-management";
import type { Branch } from "../types";
import { FailureNotice, ManagementForm, TextField, ToggleField, value } from "./form-controls";
import { buttonClass } from "./styles";

export function Branches({ center, initial, canCreate, canEdit }: {
  center: number; initial: Branch[]; canCreate: boolean; canEdit: boolean;
}) {
  const [selection, setSelection] = useState<"new" | number | null>(null);
  const query = useManagement(center, "branches", { ok: true, data: initial });
  if (query.data?.ok === false) return <FailureNotice failure={query.data} />;
  const branches = query.data?.data ?? initial;
  const selected = branches.find((branch) => branch.id === selection);
  const canToggle = canCreate;

  return (
    <>
      <section className="crm-panel crm-insight min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Filiallar ro‘yxati</h2>
          {canCreate && <button className={buttonClass} type="button" onClick={() => setSelection("new")}>Filial qo‘shish</button>}
        </div>
        {branches.length === 0 && <p className="crm-muted text-sm">Ko‘rinadigan filiallar yo‘q.</p>}
        <ul className="crm-record-list">
          {branches.map((branch) => (
            <li key={branch.id}>
              <div className="min-w-0">
                <p className="font-semibold">{branch.name}</p>
                <p className="crm-muted mt-1 text-sm">{[branch.address, branch.phone].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="crm-muted text-xs">{branch.is_active ? "Faol" : "Nofaol"}</span>
              {canEdit && <button className={buttonClass} type="button" onClick={() => setSelection(branch.id)}>Tahrirlash</button>}
            </li>
          ))}
        </ul>
      </section>
      {(selection === "new" || selected) && (
        <section className="crm-panel crm-insight" key={selection}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{selected ? "Filialni tahrirlash" : "Yangi filial"}</h2>
            <button type="button" className={buttonClass} onClick={() => setSelection(null)}>Bekor qilish</button>
          </div>
          <ManagementForm center={center} onSaved={() => setSelection(null)} collect={(form) => {
            const input = { name: value(form, "name"), address: value(form, "address"), phone: value(form, "phone") || null,
              ...(canToggle ? { is_active: form.has("is_active") } : {}) };
            return selected ? { operation: "updateBranch", id: selected.id, input } : { operation: "createBranch", input };
          }}>
            {(failure) => (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField name="name" label="Filial nomi" value={selected?.name} failure={failure} required />
                  <TextField name="address" label="Manzil" value={selected?.address} failure={failure} required />
                  <TextField name="phone" label="Telefon" value={selected?.phone} type="tel" failure={failure} />
                </div>
                {canToggle && <ToggleField checked={selected?.is_active ?? true} failure={failure} />}
              </>
            )}
          </ManagementForm>
        </section>
      )}
    </>
  );
}
