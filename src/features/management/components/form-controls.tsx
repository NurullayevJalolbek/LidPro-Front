"use client";

import { CrmDatePicker } from "@/components/ui/crm-date-picker";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { RequiredMark } from "@/components/ui/required-mark";
import { useId, type ReactNode } from "react";
import type { ManagementMutation } from "../schemas/management";
import { useManagementSave } from "../hooks/use-management";
import type { Failure } from "../types";

import { CrmCheckbox } from "./selection-controls";
import { primaryButtonClass } from "./styles";
const inputClass = "crm-input mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm";

export function FailureNotice({ failure }: { failure: Failure }) {
  return <p role="alert" className="crm-error mb-3 rounded-xl px-3 py-2 text-sm">{failure.message}</p>;
}

export function fieldMessage(failure: Failure | null, name: string) {
  return Object.entries(failure?.errors ?? {}).find(([key]) => key === name || key.startsWith(name + "."))?.[1]?.[0];
}

export function TextField({ name, label, value, failure, type = "text", required = false }: {
  name: string; label: string; value?: string | null; failure: Failure | null; type?: string; required?: boolean;
}) {
  const id = useId();
  const error = fieldMessage(failure, name);
  if (type === "date") {
    return <CrmDatePicker name={name} label={label} defaultValue={value} required={required} error={error} />;
  }
  return (
    <label className="min-w-0 text-sm font-medium" htmlFor={id}>
      {label}{required && <RequiredMark />}
      <input id={id} name={name} type={type} className={inputClass} defaultValue={value ?? ""}
        autoComplete={type === "password" ? "new-password" : undefined} required={required}
        aria-invalid={Boolean(error)} aria-describedby={error ? id + "-error" : undefined} />
      {error && <span id={id + "-error"} className="crm-error-text mt-1 block text-xs">{error}</span>}
    </label>
  );
}

export function ToggleField({ checked, failure }: { checked: boolean; failure: Failure | null }) {
  const error = fieldMessage(failure, "is_active");
  return (
    <label className="text-sm font-medium">
      <span className="flex items-center gap-2"><CrmCheckbox name="is_active" defaultChecked={checked} />Faol</span>
      {error && <span className="crm-error-text block text-xs">{error}</span>}
    </label>
  );
}

export function Choices({ name, label, options, selected, failure }: {
  name: string; label: string; options: { value: string | number; label: string }[];
  selected: readonly (string | number)[]; failure: Failure | null;
}) {
  const error = fieldMessage(failure, name);
  return (
    <fieldset className="crm-fieldset min-w-0 rounded-xl p-3">
      <legend className="px-1 text-sm font-semibold">{label}</legend>
      {options.length === 0 && <p className="crm-muted text-xs">Mavjud yozuvlar yo‘q.</p>}
      <div className="grid gap-2">
        {options.map((option) => (
          <label key={option.value} className="crm-employee-option">
            <CrmCheckbox name={name} value={option.value} defaultChecked={selected.includes(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="crm-error-text mt-2 text-xs">{error}</p>}
    </fieldset>
  );
}

export function ManagementForm({ center, collect, children, onSaved, blocked = false }: {
  center: number; collect: (form: FormData) => ManagementMutation;
  children: (failure: Failure | null) => ReactNode; onSaved?: () => void; blocked?: boolean;
}) {
  const save = useManagementSave(center);
  const offline = useNetworkStatus().status === "offline";
  const failure = save.data?.ok === false ? save.data : null;
  return (
    <form className="grid gap-3" method="post" onSubmit={(event) => {
      event.preventDefault();
      if (save.isPending || blocked || offline || !navigator.onLine) return;
      save.mutate(collect(new FormData(event.currentTarget)), {
        onSuccess(result) { if (result.ok) onSaved?.(); },
      });
    }}>
      {failure && <FailureNotice failure={failure} />}
      {save.isError && <p role="alert" className="crm-error-text text-sm">So‘rovni yuborib bo‘lmadi. Qayta urinib ko‘ring.</p>}
      {children(failure)}
      <div className="flex flex-wrap items-center gap-3">
        <button className={primaryButtonClass} type="submit" disabled={save.isPending || blocked || offline}>{save.isPending ? "Saqlanmoqda…" : "Saqlash"}</button>
        {offline && <p className="crm-muted text-sm" role="status">Aloqa tiklangach saqlashingiz mumkin.</p>}
        {save.data?.ok && <p className="crm-muted text-sm" role="status">Saqlandi.</p>}
      </div>
    </form>
  );
}

export function value(form: FormData, name: string): string {
  return String(form.get(name) ?? "");
}
