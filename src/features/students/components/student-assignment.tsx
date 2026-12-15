"use client";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { RequiredMark } from "@/components/ui/required-mark";
import { FailureNotice, fieldMessage, TextField, value } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { primaryButtonClass } from "@/features/management/components/styles";
import { useSaveStudent } from "../hooks/use-students";
import type { Options, Student } from "../types";
import { fullName } from "./student-fields";

export function StudentAssignment({ center, student, options, onClose }: {
  center: number; student?: Student; options: Options; onClose: () => void;
}) {
  const save = useSaveStudent(center);
  const offline = useNetworkStatus().status === "offline";
  const failure = save.data?.ok === false ? save.data : null;
  const groups = options.groups.filter(({ branch_id }) => branch_id === student?.branch_id);
  return (
    <SidePanel title={student ? "Guruhga biriktirish" : "Yangi guruh"} onClose={onClose} preventClose={save.isPending}>
      <form className="grid gap-4" onSubmit={(event) => {
        event.preventDefault();
        if (offline || save.isPending || !navigator.onLine) return;
        const form = new FormData(event.currentTarget);
        save.mutate(student ? { kind: "assign", id: student.id, group_id: Number(value(form, "group_id")) || null }
          : { kind: "group", name: value(form, "name"), branch_id: Number(value(form, "branch_id")) },
        { onSuccess(result) { if (result.ok) onClose(); } });
      }}>
        {failure && <FailureNotice failure={failure} />}
        {save.isError && <p role="alert" className="crm-error-text">Saqlab bo‘lmadi.</p>}
        {student ? <>
          <div><p className="font-semibold">{fullName(student)}</p><p className="crm-muted text-sm">{student.branch_name}</p></div>
          <label className="crm-filter-field">
            Guruh
            <CrmSelect name="group_id" defaultValue={student.student_group_id ?? ""} aria-invalid={Boolean(fieldMessage(failure, "group_id"))}>
              <option value="">Guruhsiz</option>
              {groups.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </CrmSelect>
            {fieldMessage(failure, "group_id") && <span className="crm-error-text text-xs">{fieldMessage(failure, "group_id")}</span>}
          </label>
          {!groups.length && <p className="crm-muted text-sm">Bu filialda guruh yo‘q. Avval guruh yarating.</p>}
        </> : <>
          <TextField name="name" label="Guruh nomi" required failure={failure} />
          <label className="crm-filter-field">
            <span>Filial<RequiredMark /></span>
            <CrmSelect name="branch_id" required defaultValue={options.branches.length === 1 ? options.branches[0].id : ""}
              aria-invalid={Boolean(fieldMessage(failure, "branch_id"))}>
              <option value="">Filialni tanlang</option>
              {options.branches.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </CrmSelect>
            {fieldMessage(failure, "branch_id") && <span className="crm-error-text text-xs">{fieldMessage(failure, "branch_id")}</span>}
          </label>
        </>}
        <button className={primaryButtonClass} type="submit" disabled={offline || save.isPending || (!student && options.branches.length === 0)}>
          {save.isPending ? "Saqlanmoqda…" : "Saqlash"}
        </button>
      </form>
    </SidePanel>
  );
}
