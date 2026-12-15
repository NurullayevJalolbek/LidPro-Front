"use client";

import { useId, useState } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";
import type { Failure } from "../types";
import { fieldMessage } from "./form-controls";
import { CrmCheckbox } from "./selection-controls";
import { matchesSearch } from "./list-filter";

export function EmployeeSelection({ name, label, options, initial, failure }: {
  name: string; label: string; options: { id: number; name: string }[]; initial: number[]; failure: Failure | null;
}) {
  const id = useId();
  const [selected, setSelected] = useState(initial);
  const [search, setSearch] = useState("");
  const error = fieldMessage(failure, name);
  const chosen = options.filter((option) => selected.includes(option.id));
  const visible = options.filter((option) => matchesSearch(search.trim(), option.name));

  function toggle(value: number) {
    setSelected((previous) => previous.includes(value)
      ? previous.filter((item) => item !== value)
      : [...previous, value]);
  }

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      {selected.map((value) => <input key={value} type="hidden" name={name} value={value} />)}
      {chosen.length > 0 && <div className="mb-1.5 flex flex-wrap gap-1.5">
        {chosen.map((option) => (
          <button className="crm-employee-tag gap-1.5" type="button" key={option.id} onClick={() => toggle(option.id)}
            aria-label={`${option.name} — tanlovdan olib tashlash`}>
            {option.name}<CrmIcon name="close" className="size-3" />
          </button>
        ))}
      </div>}
      {options.length > 0 ? (
        <details className="crm-input crm-multi-select" aria-describedby={error ? id : undefined}>
          <summary className="crm-employee-picker">
            <span>{label}ni tanlash</span>
            <CrmIcon name="chevron" className="crm-select-chevron" />
          </summary>
          <div className="crm-multi-options">
            <input type="search" className="crm-input w-full rounded-lg px-3 py-2 text-sm" aria-label={`${label} bo‘yicha qidirish`}
              placeholder="Qidirish…" value={search} onChange={(event) => setSearch(event.target.value)} />
            <div className="grid max-h-44 gap-1 overflow-auto">
              {visible.map((option) => (
                <label key={option.id} className="crm-employee-option">
                  <CrmCheckbox checked={selected.includes(option.id)} onChange={() => toggle(option.id)} />
                  <span>{option.name}</span>
                </label>
              ))}
              {visible.length === 0 && <p className="crm-muted px-1 py-2 text-sm">Mos yozuv topilmadi.</p>}
            </div>
          </div>
        </details>
      ) : <p className="crm-muted crm-fieldset rounded-xl px-3 py-2.5 text-sm">Bu markazda {label.toLocaleLowerCase("uz")} mavjud emas.</p>}
      {error && <p id={id} role="alert" className="crm-error-text mt-1 text-xs">{error}</p>}
    </fieldset>
  );
}
