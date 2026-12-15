"use client";

import { CalendarDays } from "lucide-react";
import { useId, useState } from "react";

const phonePrefix = "+998";
const localPhone = /^(?:\+998)?([0-9]{9})$/;

type FieldProps = {
  name: string;
  label: string;
  value?: string | null;
  error?: string;
};

export function StudentPhoneField({ name, label, value, error }: FieldProps) {
  const id = useId();
  const digits = value?.replace(/[\s()-]/g, "") ?? "";
  const initial = localPhone.exec(digits)?.[1] ?? "";
  const [subscriber, setSubscriber] = useState(initial);
  const legacy = Boolean(value && !initial);
  const [replacement, setReplacement] = useState(false);

  return (
    <label className="min-w-0 text-sm font-medium" htmlFor={id}>
      {label}
      <span className="crm-student-input crm-input">
        <span id={id + "-prefix"} className="crm-student-phone-prefix">{phonePrefix}</span>
        <input id={id} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="90 123 45 67"
          value={subscriber} pattern="[0-9]{9}" title="+998 dan keyin 9 ta raqam kiriting"
          aria-invalid={Boolean(error)} aria-describedby={[id + "-prefix", legacy && id + "-legacy", error && id + "-error"].filter(Boolean).join(" ")}
          onChange={(event) => {
            const raw = event.target.value.replace(/[^0-9]/g, "");
            const national = raw.length > 9 && raw.startsWith("998") ? raw.slice(3) : raw;
            setSubscriber(national.slice(0, 9));
            setReplacement(true);
          }} />
        <input type="hidden" name={name} value={subscriber ? phonePrefix + subscriber : legacy && !replacement ? value ?? "" : ""} />
      </span>
      {legacy && !replacement && <span id={id + "-legacy"} className="crm-muted mt-1 block text-xs">Saqlangan raqam: {value}</span>}
      {error && <span id={id + "-error"} className="crm-error-text mt-1 block text-xs">{error}</span>}
    </label>
  );
}

export function StudentDateField({ name, label, value, error }: FieldProps) {
  const id = useId();
  return (
    <label className="min-w-0 text-sm font-medium" htmlFor={id}>
      {label}
      <span className="crm-student-input crm-student-date crm-input">
        <input id={id} name={name} type="date" defaultValue={value ?? ""}
          aria-invalid={Boolean(error)} aria-describedby={error ? id + "-error" : undefined} />
        <CalendarDays size={18} className="crm-student-calendar-icon" aria-hidden="true" />
      </span>
      {error && <span id={id + "-error"} className="crm-error-text mt-1 block text-xs">{error}</span>}
    </label>
  );
}
