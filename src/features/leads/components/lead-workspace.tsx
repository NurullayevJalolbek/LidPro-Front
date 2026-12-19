"use client";

import { LiveSearch } from "@/components/shared/live-search";

import Link from "next/link";
import { Archive, ArrowLeft, ChevronLeft, ChevronRight, Filter, LayoutGrid, List, Plus, RefreshCw, Settings2 } from "lucide-react";
import { createPortal } from "react-dom";
import { HeaderSlot } from "@/components/layouts/crm-frame";
import { useContext, useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StatusToast, type StatusNotice } from "@/components/ui/status-toast";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { FailureNotice, value } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import type { Outcome } from "@/features/management/types";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { LeadSource, LeadStage, sourceLabels } from "../enums";
import { previewMove, useLeadMutation, useLeadOptions, useLeadResults } from "../hooks/use-leads";
import type { LeadAction, LeadFilters } from "../schemas";
import type { LeadDetails, LeadResult, Options, StageOption } from "../types";
import { StageEditor, pipelineStages, ExportLeads } from "./pipeline-tools";
import { LeadEditor, LeadProfile, PipelineEditor } from "./lead-dialogs";
import { LeadBoard, LeadTable } from "./lead-views";

type Panel = { kind: "stage"; stage?: StageOption } | { kind: "pipeline" } | { kind: "filter" }
  | { kind: "profile"; id: number } | { kind: "editor"; stage?: string; record?: LeadDetails };

export function LeadWorkspace({ center, permissions, initial, initialOptions, initialFilters }: {
  center: number; permissions: CenterPermission[]; initial: Outcome<LeadResult>; initialOptions: Options; initialFilters: LeadFilters;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const slot = useContext(HeaderSlot);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<number | null>(null);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const optionsQuery = useLeadOptions(center, initialOptions);
  const options = optionsQuery.data?.ok ? optionsQuery.data.data : initialOptions;
  const query = useLeadResults(center, filters, filters === initialFilters ? initial : undefined);
  const mutation = useLeadMutation(center, filters);
  const { browserOffline: offline } = useNetworkStatus();
  const canManage = permissions.includes(CenterPermission.ManageLeads);
  const canConfigure = permissions.includes(CenterPermission.ManageLeadSettings);
  const result = query.data?.ok ? query.data.data : null;
  const pipeline = options.pipelines.find(({ id }) => id === filters.pipeline_id);
  const stages = pipelineStages(options.stages, pipeline);
  const activeFilters = Boolean(filters.search || filters.source || filters.branch_id || filters.assignee_id || filters.stage);
  const pending = mutation.isPending ? mutation.variables : undefined;
  const order = pending?.kind === "pipeline" && pending.id === pipeline?.id ? pending.input.layout?.order : pipeline?.layout?.order;
  const board = result?.kind === "board" ? result.columns : null;
  const ordered = board && order ? [...board].sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage)) : board;
  const columns = ordered && pending?.kind === "move" ? previewMove(ordered, pending.id, pending.stage) : ordered;
  const canViewInbox = pipeline?.can_view_inbox === true;
  const editableStages = stages.filter(s => canViewInbox || s.id !== LeadStage.Inbox);
  const list = result?.kind === "list" ? result.list : null;
  const isBusy = offline || mutation.isPending;

  function update(next: Partial<LeadFilters>) {
    setFilters((previous) => ({ ...previous, column_pages: undefined, page: 1, ...next }));
  }

  function scrollBoard(direction: number) {
    const board = document.getElementById("crm-lead-board");
    if (!board) return;
    board.scrollBy({ left: direction * board.clientWidth * 0.85,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  function reset() {
    update({ search: undefined, source: undefined, branch_id: undefined, assignee_id: undefined, stage: undefined });
  }

  function saveStages(next: StageOption[], accept = pipeline?.layout?.accept ?? LeadStage.Contact, inboxUsers?: number[]) {
    if (!pipeline || !canConfigure) return;
    run({ kind: "pipeline", id: pipeline.id, input: {
      name: pipeline.name,
      ...(inboxUsers ? { inbox_user_ids: inboxUsers } : {}),
      stage_labels: Object.fromEntries(next.map(s => [s.id, s.label])),
      layout: { order: next.map(s => s.id), accept,
        colors: Object.fromEntries(next.flatMap(s => s.color ? [[s.id, s.color]] : [])) },
    } });
  }

  function run(action: LeadAction) {
    if (isBusy) return;
    mutation.mutate(action, {
      onSuccess(outcome) {
        setArchiveTarget(null);
        if (!outcome.ok) {
          setNotice({ tone: "error", title: "Amal bajarilmadi", message: Object.values(outcome.errors ?? {}).flat()[0] ?? outcome.message });
          return;
        }
        if (action.kind === "pipeline") setPanel(null);
        setNotice({ tone: "success", title: action.kind === "assign" ? "Lidlar biriktirildi"
          : action.kind === "pipeline" ? "Voronkalar saqlandi" : action.kind === "accept" ? "Lid qabul qilindi"
          : action.kind === "archive" ? "Lid arxivlandi" : action.kind === "restore" ? "Lid qaytarildi" : "Bosqich yangilandi", message: "" });
        if (list && list.meta.current_page > 1 && list.data.length === 1 && action.kind !== "accept") {
          update({ page: list.meta.current_page - 1 });
        }
      },
      onError() { setNotice({ tone: "error", title: "So‘rov bajarilmadi", message: "" }); setArchiveTarget(null); },
    });
  }

  return <>
    {slot && createPortal(
      <div className="crm-pipeline-group" role="group" aria-label="Savdo doskasi">
        <CrmSelect aria-label="Savdo doskasi" value={filters.pipeline_id}
          onChange={event => update({ pipeline_id: Number(event.target.value), stage: undefined })}>
          {options.pipelines.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </CrmSelect>
        {canConfigure && <button type="button" disabled={isBusy} aria-label="Yangi savdo doskasi" title="Yangi savdo doskasi"
          onClick={() => setPanel({kind:"pipeline"})}><Plus size={18} /></button>}
      </div>, slot)}
    <section className="crm-panel crm-lead-toolbar" aria-label="Lidlar boshqaruvi">
      <div className="crm-lead-toolbar-main">
        <button type="button" className={buttonClass} onClick={() => setPanel({ kind: "filter" })}>
          <Filter size={16} aria-hidden /> Filtr {activeFilters && <span className="crm-lead-active-dot" aria-label="Faol" />}
        </button>
        <LiveSearch className="flex-1" value={filters.search} maxLength={180} placeholder="Ism, telefon, email yoki ID"
          onSearch={search => update({ search: search || undefined })} />
      </div>
      <div className="crm-lead-toolbar-actions">
        <div className="crm-lead-toggle" role="group" aria-label="Ko‘rinish">
          <button type="button" aria-pressed={filters.view === "board"} disabled={Boolean(filters.archived)} title="Doska" aria-label="Doska"
            onClick={() => update({ view: "board", stage: undefined })}><LayoutGrid size={17} aria-hidden /></button>
          <button type="button" aria-pressed={filters.view === "list"} title="Jadval" aria-label="Jadval"
            onClick={() => update({ view: "list" })}><List size={17} aria-hidden /></button>
        </div>
        <ExportLeads center={center} filters={filters} stages={stages} disabled={isBusy || !result} onError={setNotice} />
        <button type="button" className={buttonClass} title="Yangilash" aria-label="Ro‘yxatni yangilash" disabled={query.isFetching || offline} onClick={() => { void optionsQuery.refetch(); void query.refetch(); }}>
          <RefreshCw size={17} aria-hidden />
        </button>
        <button type="button" className={buttonClass} onClick={() => update(filters.archived
          ? { archived: undefined, view: "board", stage: undefined } : { archived: 1, view: "list", stage: undefined })}>
          {filters.archived ? <ArrowLeft size={16} aria-hidden /> : <Archive size={16} aria-hidden />} {filters.archived ? "Bazaga qaytish" : "Arxiv"}
        </button>
        {canConfigure && <Link className={buttonClass} href={routes.leadIntegrations + "?center=" + center}><Settings2 size={16} aria-hidden /> Sozlamalar</Link>}
        {canManage && !filters.archived && <button type="button" className={primaryButtonClass} disabled={offline || !options.branches.some(({ is_active }) => is_active)}
          onClick={() => setPanel({ kind: "editor" })}><Plus size={18} aria-hidden /> Yangi lid</button>}
      </div>
    </section>
    {columns && <header className="crm-lead-summary">
      <div><h2>{pipeline?.name ?? "Savdo doskasi"}</h2><p>{columns.reduce((total, item) => total + item.total, 0)} ta lid</p></div>
      <div className="flex gap-2">
        <button type="button" className="crm-employee-icon" aria-controls="crm-lead-board" aria-label="Chapga surish" onClick={() => scrollBoard(-1)}><ChevronLeft size={18} /></button>
        <button type="button" className="crm-employee-icon" aria-controls="crm-lead-board" aria-label="O‘ngga surish" onClick={() => scrollBoard(1)}><ChevronRight size={18} /></button>
      </div>
    </header>}
    {query.isPending && <p role="status" className="crm-muted py-4">Lidlar yuklanmoqda…</p>}
    {query.data?.ok === false && <FailureNotice failure={query.data} />}
    {query.isError && <p className="crm-error-text" role="alert">Lidlar yuklanmadi.</p>}
    {panel?.kind === "pipeline" && <PipelineEditor center={center} stages={options.stages} onClose={() => setPanel(null)}
      onSaved={() => { setPanel(null); setNotice({tone:"success",title:"Doska yaratildi",message:""}); }} />}
    {panel?.kind === "stage" && <StageEditor stage={panel.stage} stages={stages} busy={isBusy} accept={pipeline?.layout?.accept ?? LeadStage.Contact}
      inboxUsers={pipeline?.inbox_user_ids ?? null} options={options}
      onSave={saveStages} onClose={() => setPanel(null)} />}
    {columns && <LeadBoard canViewInbox={canViewInbox} inboxCount={pipeline?.inbox_user_ids?.length} key={filters.pipeline_id} canConfigure={canConfigure} busy={isBusy} branches={options.branches}
      accept={pipeline?.layout?.accept ?? LeadStage.Contact}
      onConfigure={(stage) => setPanel({kind:"stage", stage})} onReorder={saveStages}
      onAdd={options.branches.some(b => b.is_active) ? stage => setPanel({kind:"editor", stage}) : undefined}
      onPage={(stage, page) => update({column_pages:{...filters.column_pages, [stage]:page}})}
      onArchive={setArchiveTarget}
      onAssign={(ids, assignee_id) => run({kind:"assign",input:{ids, assignee_id, pipeline_id:filters.pipeline_id}})}
      columns={columns} stages={stages} canEdit={canManage && !offline}
      onOpen={(id) => setPanel({ kind: "profile", id })}
      onAccept={(id) => run({ kind: "accept", id })} onMove={(id, stage) => run({ kind: "move", id, stage })}
      onStage={(stage) => update({ stage, view: "list" })} />}
    {list && <section className="crm-panel p-4 sm:p-5">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{filters.archived ? "Arxivdagi lidlar" : stages.find(({ id }) => id === filters.stage)?.label ?? "Lidlar jadvali"}</h2>
        {activeFilters && <button className={buttonClass} type="button" onClick={reset}>Tozalash</button>}
      </header>
      <LeadTable list={list} stages={stages} filtered={activeFilters} onOpen={(id) => setPanel({ kind: "profile", id })} onReset={reset} />
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="crm-muted text-sm">{list.meta.from ?? 0}–{list.meta.to ?? 0} / Jami {list.meta.total}</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <form className="flex items-center gap-2" onSubmit={(event) => {
            event.preventDefault();
            const size = Number(value(new FormData(event.currentTarget), "per_page"));
            if (Number.isInteger(size) && size >= 1 && size <= 100) update({ per_page: size });
          }}>
            <label className="text-sm">Har sahifada <input key={filters.per_page} name="per_page" type="number" required min={1} max={100}
              defaultValue={filters.per_page ?? 20} className="crm-input ml-1 w-16 rounded-lg p-1.5" /></label>
            <button className={buttonClass} type="submit">Qo‘llash</button>
          </form>
          <button type="button" className="crm-employee-icon" aria-label="Oldingi sahifa" disabled={list.meta.current_page <= 1} onClick={() => update({ page: list.meta.current_page - 1 })}><ChevronLeft size={17} aria-hidden /></button>
          <span className="crm-muted text-sm" aria-live="polite">{list.meta.current_page} / {list.meta.last_page}</span>
          <button type="button" className="crm-employee-icon" aria-label="Keyingi sahifa" disabled={list.meta.current_page >= list.meta.last_page} onClick={() => update({ page: list.meta.current_page + 1 })}><ChevronRight size={17} aria-hidden /></button>
        </div>
      </footer>
    </section>}
    {panel?.kind === "filter" && <LeadFiltersPanel initial={filters} options={options} stages={stages} onClose={() => setPanel(null)}
      onApply={(next) => { update(next); setPanel(null); }} onClear={() => { reset(); setPanel(null); }} />}
    {panel?.kind === "editor" && <LeadEditor center={center} pipeline={filters.pipeline_id} stage={panel.stage ?? filters.stage ?? editableStages[0]?.id}
      stages={editableStages} options={options} record={panel.record} onClose={() => setPanel(null)}
      onSaved={() => { setPanel(null); setNotice({ tone: "success", title: "Lid saqlandi", message: "" }); }} />}
    {panel?.kind === "profile" && <LeadProfile center={center} lead={panel.id} canManage={canManage && !isBusy} stages={stages}
      onClose={() => setPanel(null)} onEdit={(record) => setPanel({ kind: "editor", record })}
      onCommand={(action) => { setPanel(null); if (action.kind === "archive") setArchiveTarget(action.id); else run(action); }} />}
    {archiveTarget !== null && <ConfirmDialog title="Lidni arxivlaysizmi?" variant="archive" pending={mutation.isPending} blocked={offline}
      onConfirm={() => run({ kind: "archive", id: archiveTarget })} onCancel={() => setArchiveTarget(null)}>
      <p>Lid arxivga o‘tadi. U yerdan istalgan vaqtda qaytarish mumkin.</p>
    </ConfirmDialog>}
    {notice && <StatusToast notice={notice} onDismiss={() => setNotice(null)} />}
  </>;
}

function LeadFiltersPanel({ initial, options, stages, onClose, onApply, onClear }: {
  initial: LeadFilters; options: Options; stages: StageOption[]; onClose: () => void;
  onApply: (value: Partial<LeadFilters>) => void; onClear: () => void;
}) {
  const people = [...new Map(options.branches.flatMap(({ assignees }) => assignees).map((item) => [item.id, item])).values()];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onApply({ source: (value(form, "source") || undefined) as LeadSource | undefined,
      stage: (value(form, "stage") || undefined) as string | undefined,
      branch_id: Number(value(form, "branch_id")) || undefined, assignee_id: Number(value(form, "assignee_id")) || undefined });
  }
  return <SidePanel title="Lidlar filtri" onClose={onClose}>
    <form className="grid gap-4" onSubmit={submit}>
      <label className="crm-filter-field">Manba
        <CrmSelect name="source" defaultValue={initial.source ?? ""}>
          <option value="">Barcha manbalar</option>
          {Object.entries(sourceLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </CrmSelect>
      </label>
      <label className="crm-filter-field">Filial
        <CrmSelect name="branch_id" defaultValue={initial.branch_id ?? ""}>
          <option value="">Barcha filiallar</option>
          {options.branches.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </CrmSelect>
      </label>
      <label className="crm-filter-field">Mas’ul
        <CrmSelect name="assignee_id" defaultValue={initial.assignee_id ?? ""}>
          <option value="">Barcha xodimlar</option>
          {people.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </CrmSelect>
      </label>
      <label className="crm-filter-field">Bosqich
        <CrmSelect name="stage" defaultValue={initial.stage ?? ""}>
          <option value="">Barcha bosqichlar</option>
          {stages.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </CrmSelect>
      </label>
      <div className="flex gap-2"><button type="submit" className={primaryButtonClass}>Qo‘llash</button>
        <button type="button" className={buttonClass} onClick={onClear}>Tozalash</button></div>
    </form>
  </SidePanel>;
}
