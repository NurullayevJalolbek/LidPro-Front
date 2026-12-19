"use client";

import { LiveSearch } from "@/components/shared/live-search";
import { useState } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import { genderLabels, statusLabels } from "../enums";
import { filtersSchema, type Filters } from "../schemas";
import type { Options } from "../types";

export function StudentFilters({ filters, options, onChange }: { filters: Filters; options: Options; onChange: (value: Filters) => void }) {
  const [open, setOpen] = useState(false);
  const count = Object.entries(filters).filter(([key, value]) => !["page", "per_page", "archived", "search"].includes(key) && value != null && value !== "").length;
  return (
    <>
      <LiveSearch value={filters.search} maxLength={120} placeholder="F.I.Sh., telefon yoki ID" onSearch={search => {
        const next: Filters = { ...filters, search };
        if (!search) delete next.search;
        onChange(next);
      }} />
      <button className={buttonClass} type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <CrmIcon name="filter" className="size-4" /> Filtr{count > 0 && <span className="crm-filter-count">{count}</span>}
      </button>
      {open && <SidePanel title="O‘quvchilar filtri" onClose={() => setOpen(false)}>
        <FilterForm initial={filters} options={options} onChange={(value) => { onChange(value); setOpen(false); }} />
      </SidePanel>}
    </>
  );
}

function FilterForm({ initial, options, onChange }: { initial: Filters; options: Options; onChange: (value: Filters) => void }) {
  const [region, setRegion] = useState(initial.region_id ?? 0);
  const [district, setDistrict] = useState(initial.locality_id ?? 0);
  const [branch, setBranch] = useState(initial.branch_id ?? 0);
  const [group, setGroup] = useState(initial.group_id ?? 0);
  const direct = new Set(options.regions.filter((row) => row.region_id === region).map(({ id }) => id));
  const pairs = (rows: { id: number; name: string }[]) => rows.map(({ id, name }) => [String(id), name]);
  const fields = [
    { name: "branch_id", label: "Filial", values: pairs(options.branches), value: branch, change: (id: number) => { setBranch(id); setGroup(0); } },
    { name: "group_id", label: "Guruh", values: pairs(options.groups.filter((row) => !branch || row.branch_id === branch)), value: group, change: setGroup },
    { name: "region_id", label: "Viloyat", values: pairs(options.regions.filter((row) => row.region_id === null)), value: region, change: (id: number) => { setRegion(id); setDistrict(0); } },
    { name: "locality_id", label: "Shahar yoki tuman", values: pairs(options.regions.filter((row) => direct.has(row.id) || (row.region_id !== null && direct.has(row.region_id)))), value: district, change: setDistrict, disabled: !region },
    { name: "status", label: "Holati", values: Object.entries(statusLabels), initial: initial.status },
    { name: "gender", label: "Jinsi", values: Object.entries(genderLabels), initial: initial.gender },
  ];
  return (
    <form className="grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const data = Object.fromEntries([...new FormData(event.currentTarget)].filter(([, value]) => String(value).trim() !== ""));
      const parsed = filtersSchema.safeParse(data);
      if (parsed.success) onChange(initial.search ? { ...parsed.data, search: initial.search } : parsed.data);
    }}>
      {fields.map((field) => <label className="crm-filter-field" key={field.name}>
        {field.label}
        <CrmSelect name={field.name} disabled={field.disabled}
          {...(field.change ? { value: field.value || "", onChange: (event: React.ChangeEvent<HTMLSelectElement>) => field.change(Number(event.target.value)) }
            : { defaultValue: field.initial ?? "" })}>
          <option value="">Barchasi</option>
          {field.values.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </CrmSelect>
      </label>)}
      <label className="crm-filter-field">
        Millati
        <input name="nationality" maxLength={80} defaultValue={initial.nationality} className="crm-input rounded-xl" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className={primaryButtonClass} type="submit">Qo‘llash</button>
        <button className={buttonClass} type="button" onClick={() => onChange({})}>Tozalash</button>
      </div>
    </form>
  );
}
