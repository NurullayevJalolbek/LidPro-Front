"use client";

import { useState } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";
import { SidePanel } from "./side-panel";
import { CrmSelect } from "./selection-controls";
import { buttonClass, primaryButtonClass } from "./styles";

export type Filters = Record<string, string>;
type Field = { name: string; label: string; options: { value: string; label: string }[] };

export const statusFilter: Field = {
  name: "status",
  label: "Holati",
  options: [{ value: "active", label: "Faol" }, { value: "inactive", label: "Nofaol" }],
};

export function matchesStatus(active: boolean, status?: string): boolean {
  return !status || status === (active ? "active" : "inactive");
}

export function matchesSearch(search: string | undefined, ...values: (string | null)[]): boolean {
  if (!search) return true;
  const normalize = (text: string) => text.normalize("NFKC").toLocaleLowerCase("uz").replace(/[ʻʼ‘’`]/g, "'");
  const query = normalize(search);
  return values.some((value) => value !== null && normalize(value).includes(query));
}

export function ListFilter({ value, onChange, placeholder, fields = [] }: {
  value: Filters; onChange: (value: Filters) => void; placeholder: string; fields?: Field[];
}) {
  const [open, setOpen] = useState(false);
  const count = Object.values(value).filter(Boolean).length;

  function apply(filters: Filters) {
    onChange(filters);
    setOpen(false);
  }

  return (
    <>
      <button className={buttonClass} type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <CrmIcon name="filter" className="size-4" /> Filtr
        {count > 0 && <span className="crm-filter-count" aria-label={`${count} ta faol filtr`}>{count}</span>}
      </button>
      {open && (
        <SidePanel title="Filtr" onClose={() => setOpen(false)}>
          <form className="grid gap-5" method="get" onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            apply(Object.fromEntries([...values].map(([key, value]) => [key, String(value).trim()])));
          }}>
            <label className="crm-filter-field">
              Qidiruv
              <input className="crm-input rounded-xl" name="search" type="search" placeholder={placeholder} defaultValue={value.search ?? ""} autoFocus />
            </label>
            {fields.map((field) => (
              <label key={field.name} className="crm-filter-field">
                {field.label}
                <CrmSelect name={field.name} defaultValue={value[field.name] ?? ""}>
                  <option value="">Barchasi</option>
                  {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </CrmSelect>
              </label>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button type="submit" className={primaryButtonClass}>Qo‘llash</button>
              <button type="button" className={buttonClass} onClick={() => apply({})}>Tozalash</button>
            </div>
          </form>
        </SidePanel>
      )}
    </>
  );
}
