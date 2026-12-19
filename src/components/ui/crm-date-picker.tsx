"use client";

import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { dateLabel, formatDate, months } from "@/lib/utils";
import { RequiredMark } from "./required-mark";
import "./crm-date-picker.css";

const weekdays = ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"];
const iso = (date: Date) => date.toISOString().slice(0, 10);
const todayInUz = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Samarkand" }).format(new Date());

type Props = {
  label: string;
  name?: string;
  value?: string;
  defaultValue?: string | null;
  onChange?: (date: string) => void;
  required?: boolean;
  error?: string;
  heading?: string;
};

export function CrmDatePicker({ label, name, value, defaultValue, onChange, required, error, heading }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [saved, setSaved] = useState(defaultValue?.slice(0, 10) ?? "");
  const selected = value ?? saved;
  const [cursor, setCursor] = useState("");
  const [today, setToday] = useState("");

  function open() {
    const now = todayInUz();
    setToday(now);
    setCursor(selected || now);
    dialog.current?.showModal();
    focusDate();
  }

  function focusDate() {
    requestAnimationFrame(() => dialog.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
  }

  function choose(day: string) {
    dialog.current?.close();
    setSaved(day);
    onChange?.(day);
  }

  const date = new Date(cursor || "2000-01-01");
  const month = date.getUTCMonth();
  const year = date.getUTCFullYear();
  const first = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const yearStart = Math.min(year, 1900);
  const yearEnd = Math.max(year, Number(today.slice(0, 4)) + 30);

  function jump(y: number, m: number) {
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const next = new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), last)));
    if (next.getUTCFullYear() >= 1000 && next.getUTCFullYear() <= 9999) setCursor(iso(next));
  }

  function navigate(event: KeyboardEvent) {
    const offset: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key === "PageUp" || event.key === "PageDown") jump(year, month + (event.key === "PageUp" ? -1 : 1));
    else if (event.key in offset) {
      const next = new Date(Date.UTC(year, month, date.getUTCDate() + offset[event.key]));
      if (next.getUTCFullYear() >= 1000 && next.getUTCFullYear() <= 9999) setCursor(iso(next));
    } else return;
    event.preventDefault();
    focusDate();
  }

  return (
    <div className={heading ? "min-w-0" : "min-w-0 text-sm font-medium"}>
      {!heading && (
        <label htmlFor={id}>
          {label}
          {required && <RequiredMark />}
        </label>
      )}
      {name && <input type="hidden" name={name} value={selected} />}
      <button
        type="button"
        id={id}
        aria-haspopup="dialog"
        aria-label={label + (selected ? ", " + dateLabel(selected) : "")}
        className={heading ? "sb-date" : "crm-input crm-date-trigger"}
        onClick={open}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id + "-error" : undefined}
      >
        <CalendarDays size={18} aria-hidden />
        {heading || (selected ? formatDate(selected, "numeric") : <span>Sanani tanlang</span>)}
      </button>
      {error && (
        <span id={id + "-error"} className="crm-error-text mt-1 block text-xs">
          {error}
        </span>
      )}
      <dialog
        ref={dialog}
        className="crm-calendar"
        aria-label={label}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onClose={(e) => e.stopPropagation()}
        onCancel={(e) => e.stopPropagation()}
      >
        {cursor && (
          <div className="crm-calendar-body">
            <div className="crm-calendar-row">
              <strong>{label}</strong>
              <button type="button" aria-label="Kalendarni yopish" onClick={() => dialog.current?.close()}>
                <X size={17} />
              </button>
            </div>
            <div className="crm-calendar-row">
              <button type="button" aria-label="Oldingi oy" onClick={() => jump(year, month - 1)}>
                <ChevronLeft size={17} />
              </button>
              <select aria-label="Oy" value={month} onChange={(e) => jump(year, Number(e.target.value))}>
                {months.map((m, i) => (
                  <option key={m[0].toUpperCase() + m.slice(1)} value={i}>
                    {m[0].toUpperCase() + m.slice(1)}
                  </option>
                ))}
              </select>
              <select aria-label="Yil" value={year} onChange={(e) => jump(Number(e.target.value), month)}>
                {Array.from({ length: yearEnd - yearStart + 1 }, (_, i) => (
                  <option key={i}>{yearEnd - i}</option>
                ))}
              </select>
              <button type="button" aria-label="Keyingi oy" onClick={() => jump(year, month + 1)}>
                <ChevronRight size={17} />
              </button>
            </div>
            <div className="crm-calendar-days" onKeyDown={navigate}>
              {weekdays.map((day) => (
                <span key={day}>{day}</span>
              ))}
              {Array.from({ length: 42 }, (_, i) => {
                const d = new Date(Date.UTC(year, month, i - first + 1));
                const key = iso(d);
                return (
                  <button
                    type="button"
                    key={key}
                    aria-label={dateLabel(key)}
                    tabIndex={key === cursor ? 0 : -1}
                    aria-current={key === today ? "date" : undefined}
                    aria-pressed={key === selected}
                    data-other={d.getUTCMonth() !== month}
                    onClick={() => choose(key)}
                  >
                    {d.getUTCDate()}
                  </button>
                );
              })}
            </div>
            <div className="crm-calendar-row">
              <button type="button" onClick={() => choose(today)}>
                Bugun
              </button>
              {!required && (
                <button type="button" disabled={!selected} onClick={() => choose("")}>
                  Tozalash
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
