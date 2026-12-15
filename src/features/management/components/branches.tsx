"use client";

import { useId, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { RequiredMark } from "@/components/ui/required-mark";
import Link from "next/link";
import { routes } from "@/constants/routes";
import { CrmIcon } from "@/components/ui/crm-icon";
import { useManagement } from "../hooks/use-management";
import type { Branch, BranchCompanyOption, Outcome } from "../types";
import { CoordinateFields, readCoordinates } from "./coordinate-fields";
import { FailureNotice, fieldMessage, ManagementForm, TextField, ToggleField, value } from "./form-controls";
import { ListFilter, matchesSearch, matchesStatus, statusFilter, type Filters } from "./list-filter";
import { RecordAction } from "./record-action";
import { CountBadge } from "./settings-count";
import { SidePanel } from "./side-panel";
import { CrmSelect } from "./selection-controls";
import { buttonClass, primaryButtonClass } from "./styles";

export function Branches({ center, initial, canCreate, canEdit, companyOptions }: {
  center: number; initial: Branch[]; canCreate: boolean; canEdit: boolean;
  companyOptions: Outcome<BranchCompanyOption[]> | null;
}) {
  const companyErrorId = useId();
  const [selection, setSelection] = useState<"new" | number | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  const query = useManagement(center, "branches", { ok: true, data: initial });
  const companies = companyOptions?.ok ? companyOptions.data : [];
  if (query.data?.ok === false) return <FailureNotice failure={query.data} />;
  const branches = query.data?.data ?? initial;
  const selected = branches.find((branch) => branch.id === selection);
  const needsCompany = canCreate && companyOptions?.ok && companies.length === 0;
  const visible = branches.filter((branch) =>
    matchesSearch(filters.search, branch.name, branch.address, branch.phone, branch.company_name) && matchesStatus(branch.is_active, filters.status));

  return (
    <>
      <section className="crm-panel crm-settings-table min-w-0">
        <div className="crm-settings-toolbar">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="inline-flex items-center gap-2 text-xl font-bold tracking-tight">
              Filiallar <CountBadge count={branches.length} kind="branches" />
            </h2>
            <ListFilter value={filters} onChange={setFilters} placeholder="Nomi, kompaniya, manzil yoki telefon" fields={[statusFilter]} />
          </div>
          {canCreate && <button className={primaryButtonClass} type="button" disabled={!companies.length} onClick={() => setSelection("new")}>
            <CrmIcon name="plus" className="size-4" /> Filial qo‘shish
          </button>}
        </div>
        <div className="crm-settings-records">
          {companyOptions?.ok === false && <FailureNotice failure={companyOptions} />}
          {visible.length === 0 && (
            <EmptyState icon="building" filtered={branches.length > 0}
              details={branches.length ? "Filtrlarni o‘zgartirib, qayta urinib ko‘ring." : needsCompany ? "Filial qo‘shish uchun avval kompaniya yarating." : "Bu ish maydonida ko‘rinadigan filiallar yo‘q."}
              action={branches.length ? <button className={buttonClass} type="button" onClick={() => setFilters({})}>Filtrni tozalash</button>
                : needsCompany ? <Link href={routes.companyCreate + "?center=" + center} className={buttonClass}>Kompaniya qo‘shish</Link> : undefined} />
          )}
          <ul className="crm-record-list">
            {visible.map((branch) => (
              <li key={branch.id}>
                <div className="min-w-0">
                  <p className="font-semibold">{branch.name}</p>
                  <p className="crm-muted mt-1 text-sm">{[branch.company_name, branch.address, branch.phone].filter(Boolean).join(" · ")}</p>
                </div>
                {branch.company_id === null && <span className="crm-muted text-xs">Kompaniya biriktirilmagan</span>}
                <span className="crm-status" data-active={branch.is_active}>{branch.is_active ? "Faol" : "Nofaol"}</span>
                {canEdit && <RecordAction action="edit" name={branch.name} onClick={() => setSelection(branch.id)} />}
              </li>
            ))}
          </ul>
        </div>
      </section>
      {(selection === "new" || selected) && (
        <SidePanel title={selected ? "Filialni tahrirlash" : "Yangi filial"} onClose={() => setSelection(null)} key={selection}>
          <ManagementForm center={center} blocked={!selected && !companies.length} onSaved={() => setSelection(null)} collect={(form) => {
            const input = { name: value(form, "name"), address: value(form, "address"), phone: value(form, "phone") || null,
              ...readCoordinates(form),
              ...(canCreate ? { is_active: form.has("is_active") } : {}) };
            const company = Number(value(form, "company_id"));
            return selected
              ? { operation: "updateBranch", id: selected.id, input: { ...input, company_id: company || undefined } }
              : { operation: "createBranch", input: { ...input, company_id: company } };
          }}>
            {(failure) => (
              <>
                <label className="crm-filter-field">
                  <span>Kompaniya{(!selected || (Boolean(selected.company_id) && companies.length > 0)) && <RequiredMark />}</span>
                  <CrmSelect name="company_id" defaultValue={selected?.company_id ?? ""}
                    required={!selected || (Boolean(selected.company_id) && companies.length > 0)}
                    disabled={companies.length === 0} aria-invalid={Boolean(fieldMessage(failure, "company_id"))}
                    aria-describedby={fieldMessage(failure, "company_id") ? companyErrorId : undefined}>
                    <option value="" disabled={Boolean(selected?.company_id)}>{selected && !companies.length
                      ? selected.company_name ?? "Kompaniya biriktirilmagan"
                      : "Kompaniyani tanlang"}</option>
                    {companies.map(({ id, name, is_active }) => (
                      <option key={id} value={id}>{name}{!is_active && " (nofaol)"}</option>
                    ))}
                  </CrmSelect>
                  {companyOptions?.ok === false && <span className="crm-error-text text-xs">{companyOptions.message}</span>}
                  {fieldMessage(failure, "company_id") && <span id={companyErrorId} className="crm-error-text text-xs">{fieldMessage(failure, "company_id")}</span>}
                </label>
                <TextField name="name" label="Filial nomi" value={selected?.name} failure={failure} required />
                <TextField name="address" label="Manzil" value={selected?.address} failure={failure} required />
                <TextField name="phone" label="Telefon" value={selected?.phone} type="tel" failure={failure} />
                {canCreate && <ToggleField checked={selected?.is_active ?? true} failure={failure} />}
                <fieldset className="crm-fieldset min-w-0 rounded-xl p-3">
                  <legend className="px-1 text-sm font-semibold">Filial lokatsiyasi</legend>
                  <CoordinateFields initial={selected} failure={failure} />
                </fieldset>
              </>
            )}
          </ManagementForm>
        </SidePanel>
      )}
    </>
  );
}
