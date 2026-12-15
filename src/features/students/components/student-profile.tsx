"use client";

import { useId, useState, type FormEvent } from "react";
import { NotebookPen } from "lucide-react";
import { RequiredMark } from "@/components/ui/required-mark";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { FailureNotice, fieldMessage, TextField, value } from "@/features/management/components/form-controls";
import { DetailSection } from "@/features/management/components/record-details";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { primaryButtonClass } from "@/features/management/components/styles";
import { formatDate } from "@/lib/utils";
import { Gender, Relationship, StudentStatus, genderLabels, relationshipLabels, statusLabels } from "../enums";
import { useSaveStudent, useStudent } from "../hooks/use-students";
import type { StudentMutation } from "../schemas";
import type { Options, Student } from "../types";
import { StudentDateField, StudentPhoneField } from "./student-inputs";
import { fullName, sections } from "./student-fields";

export function StudentProfile({ center, options, mode, id, canDocuments, onClose }: {
  center: number; options: Options; mode: "view" | "edit" | "new"; id?: number; canDocuments: boolean; onClose: () => void;
}) {
  const query = useStudent(center, id);
  const profile = query.data?.ok ? query.data.data.data : undefined;
  const title = mode === "new" ? "Yangi o‘quvchi" : mode === "edit" ? "O‘quvchini tahrirlash" : "O‘quvchi ma’lumotlari";

  return (
    <SidePanel title={title} onClose={onClose} wide>
      {id !== undefined && query.isPending && <p className="crm-muted" role="status">Yuklanmoqda…</p>}
      {query.isError && <p role="alert" className="crm-error-text">Ma’lumotni yuklab bo‘lmadi.</p>}
      {query.data?.ok === false && <FailureNotice failure={query.data} />}
      {mode === "view" && profile && <ProfileDetails student={profile} canDocuments={canDocuments} />}
      {(mode === "new" || (mode === "edit" && profile)) &&
        <ProfileForm center={center} student={profile} options={options} canDocuments={canDocuments} onClose={onClose} />}
    </SidePanel>
  );
}

function ProfileForm({ center, student, options, canDocuments, onClose }: {
  center: number; student?: Student; options: Options; canDocuments: boolean; onClose: () => void;
}) {
  const errorId = useId();
  const save = useSaveStudent(center);
  const offline = useNetworkStatus().status === "offline";
  const [region, setRegion] = useState(student?.region_id ?? 0);
  const [district, setDistrict] = useState(student?.locality_id ?? 0);
  const failure = save.data?.ok === false ? save.data : null;
  const direct = new Set(options.regions.filter((item) => item.region_id === region).map(({ id }) => id));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (offline || save.isPending || !navigator.onLine) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => value(form, name).trim() || null;
    const number = (name: string) => Number(value(form, name)) || null;
    const input = {
      first_name: value(form, "first_name"), last_name: value(form, "last_name"), middle_name: text("middle_name"),
      birth_date: text("birth_date"), gender: text("gender") as Gender | null, nationality: text("nationality"),
      branch_id: Number(value(form, "branch_id")), status: value(form, "status") as StudentStatus, admission_year: number("admission_year"),
      course_started_on: text("course_started_on"), phone: text("phone"), second_phone: text("second_phone"), region_id: region || null, locality_id: district || null,
      address: text("address"), guardian_name: text("guardian_name"), guardian_relationship: text("guardian_relationship") as Relationship | null,
      guardian_phone: text("guardian_phone"), note: text("note"),
      ...(canDocuments ? {
        certificate_series: text("certificate_series"), certificate_number: text("certificate_number"),
        passport_number: text("passport_number"), pinfl: text("pinfl"), passport_issued_at: text("passport_issued_at"),
        guardian_passport_number: text("guardian_passport_number"), guardian_pinfl: text("guardian_pinfl"),
        guardian_passport_issued_at: text("guardian_passport_issued_at"), guardian_passport_issuer: text("guardian_passport_issuer"),
      } : {}),
    };
    const mutation: StudentMutation = student ? { kind: "update", id: student.id, input } : { kind: "create", input };
    save.mutate(mutation, { onSuccess(result) { if (result.ok) onClose(); } });
  }

  const selects = {
    branch_id: options.branches.map(({ id, name }) => [String(id), name]),
    gender: Object.entries(genderLabels),
    status: Object.entries(statusLabels),
    guardian_relationship: Object.entries(relationshipLabels),
    region_id: options.regions.filter((item) => item.region_id === null).map(({ id, name }) => [String(id), name]),
    locality_id: options.regions.filter((item) => direct.has(item.id) || (item.region_id !== null && direct.has(item.region_id))).map(({ id, name }) => [String(id), name]),
  };

  return (
    <form className="grid gap-4" method="post" onSubmit={submit}>
      {failure && <FailureNotice failure={failure} />}
      {save.isError && <p className="crm-error-text" role="alert">Saqlab bo‘lmadi. Qayta urinib ko‘ring.</p>}
      {sections.filter((section) => !section.private || canDocuments).map(({ title, icon: Icon, fields, private: optional }) => (
        <fieldset key={title} className="crm-fieldset min-w-0 rounded-xl p-3">
          <legend className="px-1 text-sm font-semibold"><span className="inline-flex items-center gap-2"><Icon size={16} aria-hidden />{title}</span></legend>
          {optional && <p className="crm-muted mb-2 text-xs">Ixtiyoriy</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(({ name, label, type, required }) => {
              if (!(name in selects)) {
                const current = student?.[name];
                const props = { name, label, value: current != null ? String(current) : null };
                const error = fieldMessage(failure, name);
                if (type === "tel") return <StudentPhoneField key={name} {...props} error={error} />;
                if (type === "date") return <StudentDateField key={name} {...props} error={error} />;
                return <TextField key={name} {...props} type={type} required={required} failure={failure} />;
              }
              const pairs = selects[name as keyof typeof selects];
              const error = fieldMessage(failure, name);
              const controlled = name === "region_id" ? { value: region ? String(region) : "", onChange: (event: React.ChangeEvent<HTMLSelectElement>) => {
                setRegion(Number(event.target.value)); setDistrict(0);
              } } : name === "locality_id" ? { value: district ? String(district) : "", disabled: !region, onChange: (event: React.ChangeEvent<HTMLSelectElement>) => setDistrict(Number(event.target.value)) }
                : { defaultValue: student?.[name] ?? (name === "status" ? StudentStatus.Active : name === "branch_id" && options.branches.length === 1 ? options.branches[0].id : "") };
              return (
                <label key={name} className="crm-filter-field">
                  <span>{label}{required && <RequiredMark />}</span>
                  <CrmSelect name={name} required={required} {...controlled} aria-invalid={Boolean(error)} aria-describedby={error ? errorId + name : undefined}>
                    <option value="">Tanlang</option>
                    {pairs.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                  </CrmSelect>
                  {error && <span className="crm-error-text text-xs" id={errorId + name}>{error}</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      <label className="crm-filter-field">
        Izoh
        <textarea name="note" className="crm-input rounded-xl p-3" maxLength={2000} rows={3} defaultValue={student?.note ?? ""} />
        {fieldMessage(failure, "note") && <span className="crm-error-text text-xs">{fieldMessage(failure, "note")}</span>}
      </label>
      <div>
        <button type="submit" className={primaryButtonClass} disabled={offline || save.isPending || !options.branches.length}>{save.isPending ? "Saqlanmoqda…" : "Saqlash"}</button>
        {offline && <p className="crm-muted mt-2 text-xs">Aloqa tiklangach saqlashingiz mumkin.</p>}
      </div>
    </form>
  );
}

function ProfileDetails({ student, canDocuments }: { student: Student; canDocuments: boolean }) {
  const display: Partial<Record<keyof Student, string | null>> = {
    branch_id: student.branch_name, region_id: student.region_name, locality_id: student.locality_name,
    status: student.archived_at ? "Arxivda" : statusLabels[student.status],
    gender: student.gender && genderLabels[student.gender], guardian_relationship: student.guardian_relationship && relationshipLabels[student.guardian_relationship],
  };
  return (
    <div className="crm-detail-stack">
      <div className="crm-detail-profile">
        <p className="font-semibold">{fullName(student)}</p>
        <span className="crm-muted text-xs">#{student.id}</span>
      </div>
      {sections.filter((section) => !section.private || canDocuments).map(({ title, icon, fields }) => (
        <DetailSection key={title} title={title} fields={fields.map(({ name, label, type }) => {
          const raw = student[name];
          const val = name in display ? display[name] : raw && type === "date" ? formatDate(String(raw), "numeric") : raw;
          return { label, icon, value: val };
        })} />
      ))}
      <DetailSection title="Qo‘shimcha" fields={[
        { label: "Guruh", icon: NotebookPen, value: student.group_name },
        { label: "Izoh", icon: NotebookPen, value: student.note, wide: true },
      ]} />
    </div>
  );
}
