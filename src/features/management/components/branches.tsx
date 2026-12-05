"use client";

import { useState } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";
import { useManagement } from "../hooks/use-management";
import type { Branch } from "../types";
import { FailureNotice, ManagementForm, TextField, ToggleField, value } from "./form-controls";
import { ListFilter, matchesSearch, matchesStatus, statusFilter, type Filters } from "./list-filter";
import { SidePanel } from "./side-panel";
import { buttonClass, primaryButtonClass } from "./styles";

export function Branches({ center, initial, canCreate, canEdit }: {
  center: number; initial: Branch[]; canCreate: boolean; canEdit: boolean;
}) {
  const [selection, setSelection] = useState<"new" | number | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  const query = useManagement(center, "branches", { ok: true, data: initial });
  if (query.data?.ok === false) return <FailureNotice failure={query.data} />;
  const branches = query.data?.data ?? initial;
  const selected = branches.find((branch) => branch.id === selection);
  const visible = branches.filter((branch) =>
    matchesSearch(filters.search, branch.name, branch.address, branch.phone) && matchesStatus(branch.is_active, filters.status));

  return (
    <>
      <section className="crm-panel crm-settings-table min-w-0">
        <div className="crm-settings-toolbar">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight">Filiallar</h2>
            <ListFilter value={filters} onChange={setFilters} placeholder="Nomi, manzili yoki telefon" fields={[statusFilter]} />
          </div>
          {canCreate && <button className={primaryButtonClass} type="button" onClick={() => setSelection("new")}>
            <CrmIcon name="plus" className="size-4" /> Filial qo‘shish
          </button>}
        </div>
        <div className="crm-settings-records">
          {visible.length === 0 && <p className="crm-muted py-3 text-sm">{branches.length ? "Filtrga mos filial topilmadi." : "Ko‘rinadigan filiallar yo‘q."}</p>}
          <ul className="crm-record-list">
            {visible.map((branch) => (
              <li key={branch.id}>
                <div className="min-w-0">
                  <p className="font-semibold">{branch.name}</p>
                  <p className="crm-muted mt-1 text-sm">{[branch.address, branch.phone].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="crm-status" data-active={branch.is_active}>{branch.is_active ? "Faol" : "Nofaol"}</span>
                {canEdit && <button className={buttonClass} type="button" onClick={() => setSelection(branch.id)}>Tahrirlash</button>}
              </li>
            ))}
          </ul>
        </div>
      </section>
      {(selection === "new" || selected) && (
        <SidePanel title={selected ? "Filialni tahrirlash" : "Yangi filial"} onClose={() => setSelection(null)} key={selection}>
          <ManagementForm center={center} onSaved={() => setSelection(null)} collect={(form) => {
            const input = { name: value(form, "name"), address: value(form, "address"), phone: value(form, "phone") || null,
              ...(canCreate ? { is_active: form.has("is_active") } : {}) };
            return selected ? { operation: "updateBranch", id: selected.id, input } : { operation: "createBranch", input };
          }}>
            {(failure) => (
              <>
                <TextField name="name" label="Filial nomi" value={selected?.name} failure={failure} required />
                <TextField name="address" label="Manzil" value={selected?.address} failure={failure} required />
                <TextField name="phone" label="Telefon" value={selected?.phone} type="tel" failure={failure} />
                {canCreate && <ToggleField checked={selected?.is_active ?? true} failure={failure} />}
              </>
            )}
          </ManagementForm>
        </SidePanel>
      )}
    </>
  );
}
