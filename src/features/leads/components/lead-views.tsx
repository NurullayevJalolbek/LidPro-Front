"use client";

import { CrmCheckbox } from "@/features/management/components/selection-controls";
import { useStageDrag } from "../hooks/use-stage-drag";
import { useState, type CSSProperties } from "react";
import { Archive, ChevronLeft, ChevronRight, GripVertical, Pencil, Plus, ArrowRight, Check, Inbox, Mail, Phone, UserRound } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { RecordAction } from "@/features/management/components/record-action";
import { formatDateTime } from "@/lib/utils";
import { LeadStage, sourceLabels } from "../enums";
import type { Branch, Column, Lead, LeadList, StageOption } from "../types";

export const leadName = (lead: Lead) => lead.name || lead.phone || lead.email || "Nomsiz lid";

export function LeadSourceBadge({ lead }: { lead: Lead }) {
  return <span className="crm-lead-source" data-source={lead.source}>{sourceLabels[lead.source]}</span>;
}

export function LeadBoard({ canViewInbox, inboxCount, onPage, canConfigure, busy, branches, accept, onConfigure, onReorder, onAdd, onAssign, onArchive, columns, stages, canEdit, onOpen, onAccept, onMove, onStage }: {
  canViewInbox: boolean; inboxCount?: number;
  onPage: (stage: string, page: number) => void;
  canConfigure: boolean; busy: boolean; branches: Branch[]; accept: string;
  onConfigure: (stage?: StageOption) => void; onReorder: (stages: StageOption[]) => void;
  onAdd?: (stage: string) => void; onAssign: (ids: number[], assignee: number) => void; onArchive: (id: number) => void;
  columns: Column[]; stages: StageOption[]; canEdit: boolean; onOpen: (id: number) => void;
  onAccept: (id: number) => void; onMove: (id: number, stage: string) => void; onStage: (stage: string) => void;
}) {
  const [dragging, setDragging] = useState<Lead | null>(null);
  const [destination, setDestination] = useState<string | null>(null);

  const startDrag = useStageDrag(reorder, busy || !canConfigure);
  const [checked, setChecked] = useState<number[]>([]);
  const available = columns.find(c => c.stage === LeadStage.Inbox)?.leads.filter(l => !l.assignee_id) ?? [];
  const selected = available.filter(l => checked.includes(l.id));
  const teams = branches.filter(b => b.is_active && selected.some(l => l.branch_id === b.id));
  const people = teams[0]?.assignees.filter(person => teams.every(b => b.assignees.some(a => a.id === person.id))) ?? [];
  const target = stages.find(s => s.id === accept)?.label;

  function reorder(from: string, to: string) {
    const next = [...stages];
    const start = next.findIndex(s => s.id === from);
    const end = next.findIndex(s => s.id === to);
    if (!canConfigure || busy || start < 1 || end < 1 || start === end) return;
    next.splice(end, 0, next.splice(start, 1)[0]);
    onReorder(next);
  }

  return <div id="crm-lead-board" className="crm-lead-board" role="region" aria-label="Savdo bosqichlari" tabIndex={0}>
    {columns.map(({ stage, total, leads, page, last_page }) => {
      const option = stages.find(s => s.id === stage);
      const label = option?.label ?? stage;
      const inbox = stage === LeadStage.Inbox;
      const allowed = !inbox || canViewInbox;
      const canDrop = canEdit && allowed && !busy;
      return <section key={stage} className="crm-lead-column" data-stage={stage}
        style={option?.color ? {"--stage-color": option.color} as CSSProperties : undefined}
        data-drop={destination === stage}
        onDragOver={(event) => {
          if (canDrop && dragging && dragging.stage !== stage) {
            event.preventDefault();
            setDestination(stage);
          }
        }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDestination(null); }}
        onDrop={(event) => {
          if (!dragging || !canDrop || dragging.stage === stage) return;
          event.preventDefault(); onMove(dragging.id, stage); setDragging(null); setDestination(null);
        }}>
        <header>
          {canConfigure && !inbox && <button type="button" className="crm-stage-grip" onPointerDown={startDrag} disabled={busy}
            title="Suring yoki chap va o‘ng tugmalarini bosing" aria-label={label + " — o‘rnini almashtirish"}
            onKeyDown={e => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const dest = stages[stages.findIndex(s => s.id === stage) + (e.key === "ArrowLeft" ? -1 : 1)];
              if (dest) reorder(stage, dest.id);
            }}><GripVertical size={16} /></button>}
          <h3>{label}</h3><span>{total}</span>
          {canConfigure && <button type="button" disabled={busy || !option} aria-label={label + " — tahrirlash"}
            onClick={() => onConfigure(option)}><Pencil size={15} /></button>}
        </header>
        {inbox && canConfigure && inboxCount !== undefined &&
          <button type="button" disabled={busy} className="crm-stage-add" onClick={() => onConfigure(option)}>
            <UserRound size={15} /> Mas’ul xodimlar ({inboxCount})
          </button>}
        {!allowed && <p className="crm-lead-column-empty">Faqat mas’ul xodimlar uchun</p>}
        {allowed && <>
        {canEdit && onAdd && <button type="button" className="crm-stage-add" onClick={() => onAdd(stage)}><Plus size={16} /> Lid qo‘shish</button>}
        {inbox && canEdit && available.length > 0 && <form className="crm-inbox-team" onSubmit={e => {
          e.preventDefault();
          const person = Number(new FormData(e.currentTarget).get("person"));
          if (selected.length && people.some(p => p.id === person)) onAssign(selected.map(l => l.id), person);
        }}>
          <label><CrmCheckbox checked={selected.length === available.length}
            onChange={e => setChecked(e.target.checked ? available.map(l => l.id) : [])} /> Sahifadagilarni tanlash</label>
          <p>Qabul qilingach → {target}</p>
          {selected.length > 0 && <>
            <select name="person" className="crm-input rounded-lg p-2" aria-label="Mas’ul xodim" required defaultValue="">
              <option value="">{people.length ? "Mas’ulni tanlang" : "Umumiy mas’ul topilmadi"}</option>
              {people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button className="crm-lead-accept" disabled={busy || !people.length}>Biriktirish ({selected.length})</button>
          </>}
        </form>}
        <div key={page} className="crm-lead-column-body">
          {leads.length ? leads.map((lead) => (
            <article key={lead.id} className="crm-lead-card" draggable={canEdit && !busy} onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", String(lead.id)); event.dataTransfer.effectAllowed = "move"; setDragging(lead);
            }} onDragEnd={() => { setDragging(null); setDestination(null); }}>
              <div className="flex items-start justify-between gap-2">
                {canEdit && inbox && !lead.assignee_id && <CrmCheckbox aria-label={leadName(lead) + " — tanlash"}
                  checked={checked.includes(lead.id)} onChange={e => setChecked(e.target.checked ? [...checked, lead.id] : checked.filter(id => id !== lead.id))} />}
                <LeadSourceBadge lead={lead} /><span className="crm-muted text-xs">#{lead.id}</span>
                {canEdit && <button type="button" disabled={busy} title="Arxivlash" aria-label={leadName(lead) + " — arxivlash"} onClick={() => onArchive(lead.id)}><Archive size={14} /></button>}
              </div>
              <button type="button" className="crm-lead-name" onClick={() => onOpen(lead.id)}>{leadName(lead)}</button>
              <div className="crm-lead-contact">
                {lead.phone && <span><Phone size={13} aria-hidden />{lead.phone}</span>}
                {lead.email && <span><Mail size={13} aria-hidden />{lead.email}</span>}
                <span><UserRound size={13} aria-hidden />{lead.assignee_name || "Biriktirilmagan"}</span>
              </div>
              <footer>
                <time dateTime={lead.received_at}>{lead.received_label}</time>
                {canEdit && stage === LeadStage.Inbox && !lead.assignee_id &&
                  <button type="button" className="crm-lead-accept" disabled={busy} aria-label={leadName(lead) + " — qabul qilish"} onClick={() => onAccept(lead.id)}><Check size={14} aria-hidden /> Qabul qilish</button>}
              </footer>
            </article>
          )) : <div className="crm-lead-column-empty"><Inbox size={21} aria-hidden /> Bu bosqichda lid yo‘q</div>}
          {total > leads.length && <button type="button" className="crm-lead-more" onClick={() => onStage(stage)}>Barcha {total} ta lid <ArrowRight size={14} aria-hidden /></button>}
        </div>
        {last_page > 1 && <footer className="flex items-center justify-between px-3 py-2 text-sm">
          <button type="button" aria-label={label + " — oldingi sahifa"} disabled={busy || page <= 1} onClick={() => onPage(stage, page - 1)}><ChevronLeft size={18} /></button>
          {page} / {last_page}
          <button type="button" aria-label={label + " — keyingi sahifa"} disabled={busy || page >= last_page} onClick={() => onPage(stage, page + 1)}><ChevronRight size={18} /></button>
        </footer>}
        </>}
      </section>;
    })}
    {canConfigure && <button type="button" className="crm-stage-new" disabled={busy || stages.length >= 50}
      onClick={() => onConfigure()}><Plus size={21} />{stages.length >= 50 ? "50 ta voronka mavjud" : "Yangi voronka"}</button>}
  </div>;
}

export function LeadTable({ list, stages, filtered, onOpen, onReset }: {
  list: LeadList; stages: StageOption[]; filtered: boolean; onOpen: (id: number) => void; onReset: () => void;
}) {
  if (!list.data.length) return <EmptyState icon="students" filtered={filtered}
    details={filtered ? "Joriy filtrga mos lid topilmadi." : "Bu ro‘yxatda hali lid yo‘q."}
    action={filtered ? <button type="button" className="crm-lead-more" onClick={onReset}>Filtrni tozalash</button> : undefined} />;
  return <div className="crm-employee-table-scroll" role="region" aria-label="Lidlar jadvali" tabIndex={0}>
    <table className="crm-employee-table crm-lead-table">
      <thead><tr>
        <th className="crm-table-number" scope="col" aria-label="Tartib raqami">#</th>
        {["Lid", "Telefon", "Manba", "Filial", "Bosqich", "Mas’ul", "Kelgan vaqt", "Amallar"].map((head) => <th scope="col" key={head}>{head}</th>)}
      </tr></thead>
      <tbody>{list.data.map((lead, index) => (
        <tr key={lead.id}>
          <td className="crm-table-number">{(list.meta.from ?? 1) + index}</td>
          <th scope="row">{leadName(lead)}<span className="crm-muted block text-xs">#{lead.id}</span></th>
          <td>{lead.phone || "—"}</td>
          <td><LeadSourceBadge lead={lead} /></td>
          <td>{lead.branch_name || "—"}</td>
          <td>{stages.find(({ id }) => id === lead.stage)?.label || "—"}</td>
          <td>{lead.assignee_name || "—"}</td>
          <td className="whitespace-nowrap">{formatDateTime(lead.received_at)}</td>
          <td><RecordAction action="view" name={leadName(lead)} onClick={() => onOpen(lead.id)} /></td>
        </tr>
      ))}</tbody>
    </table>
  </div>;
}
