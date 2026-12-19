"use client";

import { useState, type FormEvent } from "react";
import { Archive, Check, Pencil, RotateCcw } from "lucide-react";
import { RequiredMark } from "@/components/ui/required-mark";
import { FailureNotice, fieldMessage, TextField, value } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import type { Failure } from "@/features/management/types";
import { formatDateTime } from "@/lib/utils";
import { LeadStage, sourceLabels } from "../enums";
import { useLeadDetails, useLeadMutation } from "../hooks/use-leads";
import type { LeadAction } from "../schemas";
import type { LeadDetails, Options, Pipeline, StageOption } from "../types";

export function LeadProfile({ center, lead, canManage, stages, onEdit, onClose, onCommand }: {
  center: number; lead: number; canManage: boolean; stages: StageOption[];
  onEdit: (lead: LeadDetails) => void; onClose: () => void; onCommand: (action: LeadAction) => void;
}) {
  const result = useLeadDetails(center, lead);
  const data = result.data?.ok ? result.data.data : undefined;
  const fields = data ? [
    ["Telefon", data.phone], ["Email", data.email], ["Filial", data.branch_name], ["Mas’ul", data.assignee_name],
    ["Manba", sourceLabels[data.source]], ["Bosqich", stages.find(({ id }) => id === data.stage)?.label],
    ["Kelgan vaqt", formatDateTime(data.received_at)], ["Forma ID", data.meta_form_id], ["Reklama ID", data.meta_ad_id],
  ].filter((field) => field[1]) : [];

  return (
    <SidePanel title={data?.name || "Lid ma’lumotlari"} onClose={onClose} wide>
      {result.isPending && <p role="status" className="crm-muted">Yuklanmoqda…</p>}
      {result.data?.ok === false && <FailureNotice failure={result.data} />}
      {result.isError && <p role="alert" className="crm-error-text">Lid yuklanmadi.</p>}
      {data && <>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="crm-lead-source" data-source={data.source}>{sourceLabels[data.source]}</span>
          <span className="crm-muted text-sm">#{data.id}</span>
          {data.archived_at && <span className="crm-muted text-sm">Arxivda</span>}
        </div>
        <dl className="crm-lead-details">
          {fields.map(([label, field]) => <div key={label}><dt>{label}</dt><dd>{field}</dd></div>)}
        </dl>
        {data.note && <section className="crm-lead-detail-section"><h3>Izoh</h3><p className="whitespace-pre-wrap break-words text-sm">{data.note}</p></section>}
        {data.answers && Object.keys(data.answers).length > 0 && <section className="crm-lead-detail-section">
          <h3>Meta forma javoblari</h3>
          <dl className="crm-lead-details">
            {Object.entries(data.answers).map(([question, answers]) => (
              <div key={question}><dt>{question.replaceAll("_", " ")}</dt><dd>{answers.join(", ") || "—"}</dd></div>
            ))}
          </dl>
        </section>}
        {canManage && <div className="mt-5 flex flex-wrap gap-2">
          {data.archived_at ? <button type="button" className={buttonClass} onClick={() => onCommand({ kind: "restore", id: data.id })}><RotateCcw size={16} /> Qaytarish</button>
            : <>
              <button type="button" className={primaryButtonClass} onClick={() => onEdit(data)}><Pencil size={16} /> Tahrirlash</button>
              {data.assignee_id === null && data.stage === LeadStage.Inbox && <button type="button" className={buttonClass} onClick={() => onCommand({ kind: "accept", id: data.id })}><Check size={16} /> Qabul qilish</button>}
              <button type="button" className={buttonClass} onClick={() => onCommand({ kind: "archive", id: data.id })}><Archive size={16} /> Arxivlash</button>
            </>}
        </div>}
      </>}
    </SidePanel>
  );
}

export function LeadEditor({ center, pipeline, stage, options, stages, record, onClose, onSaved }: {
  center: number; pipeline: number; stage: string; options: Options; stages: StageOption[];
  record?: LeadDetails; onClose: () => void; onSaved: () => void;
}) {
  const [branchId, setBranchId] = useState(record?.branch_id ?? 0);
  const [assignee, setAssignee] = useState(record?.assignee_id ?? 0);
  const mutation = useLeadMutation(center);
  const failure = mutation.data?.ok === false ? mutation.data : null;
  const activeBranches = options.branches.filter(({ is_active }) => is_active);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => value(form, name).trim() || null;
    mutation.mutate({ kind: "save", id: record?.id, input: {
      pipeline_id: pipeline, branch_id: branchId, assignee_id: assignee || null, stage: value(form, "stage"),
      name: read("name"), phone: read("phone"), email: read("email"), note: read("note"),
    } }, { onSuccess(outcome) { if (outcome.ok) onSaved(); } });
  }

  return (
    <SidePanel title={record ? "Lidni tahrirlash" : "Yangi lid"} onClose={onClose} preventClose={mutation.isPending}>
      <form onSubmit={submit} className="grid gap-4">
        {failure && <FailureNotice failure={failure} />}
        <TextField name="name" label="Ism" failure={failure} value={record?.name} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField name="phone" type="tel" label="Telefon" failure={failure} value={record?.phone} />
          <TextField name="email" type="email" label="Email" failure={failure} value={record?.email} />
        </div>
        <p className="crm-muted -mt-2 text-xs">Ism, telefon yoki emaildan kamida bittasini kiriting.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="crm-filter-field"> <span>Filial<RequiredMark /></span>
            <CrmSelect name="branch_id" required value={branchId || ""} onChange={(event) => {
              setBranchId(Number(event.target.value)); setAssignee(0);
            }}>
              <option value="">Filialni tanlang</option>
              {activeBranches.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </CrmSelect>
            <FieldError failure={failure} name="branch_id" />
          </label>
          <label className="crm-filter-field">Mas’ul
            <CrmSelect name="assignee_id" disabled={!branchId} value={assignee || ""} onChange={(event) => setAssignee(Number(event.target.value))}>
              <option value="">Biriktirilmagan</option>
              {options.branches.find(({ id }) => id === branchId)?.assignees.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </CrmSelect>
            <FieldError failure={failure} name="assignee_id" />
          </label>
        </div>
        <label className="crm-filter-field"><span>Bosqich<RequiredMark /></span>
          <CrmSelect name="stage" defaultValue={record?.stage ?? stage} required>
            {stages.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </CrmSelect>
          <FieldError failure={failure} name="stage" />
        </label>
        <label className="crm-filter-field">Izoh
          <textarea name="note" defaultValue={record?.note ?? ""} rows={4} maxLength={4000} className="crm-input rounded-xl p-3" />
          <FieldError failure={failure} name="note" />
        </label>
        <div><button type="submit" className={primaryButtonClass} disabled={mutation.isPending || !activeBranches.length}>Saqlash</button></div>
      </form>
    </SidePanel>
  );
}

export function PipelineEditor({ center, pipeline, stages, onClose, onSaved }: {
  center: number; pipeline?: Pipeline; stages: StageOption[]; onClose: () => void; onSaved: () => void;
}) {
  const mutation = useLeadMutation(center);
  const failure = mutation.data?.ok === false ? mutation.data : null;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const stage_labels = Object.fromEntries(stages.filter(s => s.id !== LeadStage.Inbox).map(({ id }) => [id, value(form, id).trim() || null]));
    mutation.mutate({ kind: "pipeline", id: pipeline?.id, input: { name: value(form, "name"), stage_labels } }, {
      onSuccess(outcome) { if (outcome.ok) onSaved(); },
    });
  }

  return <SidePanel title={pipeline ? "Doskani tahrirlash" : "Yangi savdo doskasi"} onClose={onClose} preventClose={mutation.isPending}>
    <form onSubmit={submit} className="grid gap-4">
      {failure && <FailureNotice failure={failure} />}
      <TextField name="name" label="Doska nomi" value={pipeline?.name} required failure={failure} />
      <fieldset className="crm-fieldset grid gap-3 rounded-xl p-3">
        <legend className="px-1 text-sm font-semibold">Bosqich nomlari</legend>
        <p className="crm-muted text-sm">Yangi lidlar · doim birinchi bosqich</p>
        {stages.filter(s => s.id !== LeadStage.Inbox).map(({ id, label }) => <TextField key={id} name={id} label={label} value={pipeline?.stage_labels?.[id]} failure={failure} />)}
      </fieldset>
      <div><button type="submit" className={primaryButtonClass} disabled={mutation.isPending}>Saqlash</button></div>
    </form>
  </SidePanel>;
}

export function FieldError({ failure, name }: { failure: Failure | null; name: string }) {
  const error = fieldMessage(failure, name);
  return error ? <span className="crm-error-text text-xs">{error}</span> : null;
}
