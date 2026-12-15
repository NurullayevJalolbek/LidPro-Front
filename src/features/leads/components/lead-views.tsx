"use client";

import { useState } from "react";
import { ArrowRight, Check, Inbox, Mail, Phone, UserRound } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { RecordAction } from "@/features/management/components/record-action";
import { formatDateTime } from "@/lib/utils";
import { LeadStage, sourceLabels } from "../enums";
import type { Column, Lead, LeadList, StageOption } from "../types";

export const leadName = (lead: Lead) => lead.name || lead.phone || lead.email || "Nomsiz lid";

export function LeadSourceBadge({ lead }: { lead: Lead }) {
  return <span className="crm-lead-source" data-source={lead.source}>{sourceLabels[lead.source]}</span>;
}

export function LeadBoard({ columns, stages, canEdit, onOpen, onAccept, onMove, onStage }: {
  columns: Column[]; stages: StageOption[]; canEdit: boolean; onOpen: (id: number) => void;
  onAccept: (id: number) => void; onMove: (id: number, stage: LeadStage) => void; onStage: (stage: LeadStage) => void;
}) {
  const [dragging, setDragging] = useState<Lead | null>(null);
  const [destination, setDestination] = useState<LeadStage | null>(null);

  return <div className="crm-lead-board" role="region" aria-label="Savdo bosqichlari" tabIndex={0}>
    {columns.map(({ stage, total, leads }) => (
      <section key={stage} className="crm-lead-column" data-stage={stage}
        data-drop={Boolean(dragging && destination === stage && dragging.stage !== stage)}
        onDragOver={(event) => { if (canEdit && dragging && dragging.stage !== stage) { event.preventDefault(); setDestination(stage); } }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDestination(null); }}
        onDrop={(event) => {
          if (!dragging || !canEdit || dragging.stage === stage) return;
          event.preventDefault(); onMove(dragging.id, stage); setDragging(null); setDestination(null);
        }}>
        <header><h3>{stages.find(({ id }) => id === stage)?.label ?? stage}</h3><span>{total}</span></header>
        <div className="crm-lead-column-body">
          {leads.length ? leads.map((lead) => (
            <article key={lead.id} className="crm-lead-card" draggable={canEdit} onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", String(lead.id)); event.dataTransfer.effectAllowed = "move"; setDragging(lead);
            }} onDragEnd={() => { setDragging(null); setDestination(null); }}>
              <div className="flex items-start justify-between gap-2">
                <LeadSourceBadge lead={lead} /><span className="crm-muted text-xs">#{lead.id}</span>
              </div>
              <button type="button" className="crm-lead-name" onClick={() => onOpen(lead.id)}>{leadName(lead)}</button>
              <div className="crm-lead-contact">
                {lead.phone && <span><Phone size={13} aria-hidden />{lead.phone}</span>}
                {lead.email && <span><Mail size={13} aria-hidden />{lead.email}</span>}
                <span><UserRound size={13} aria-hidden />{lead.assignee_name || "Biriktirilmagan"}</span>
              </div>
              <footer>
                <time dateTime={lead.received_at}>{formatDateTime(lead.received_at)}</time>
                {canEdit && stage === LeadStage.Inbox && !lead.assignee_id &&
                  <button type="button" className="crm-lead-accept" aria-label={leadName(lead) + " — qabul qilish"} onClick={() => onAccept(lead.id)}><Check size={14} aria-hidden /> Qabul qilish</button>}
              </footer>
            </article>
          )) : <div className="crm-lead-column-empty"><Inbox size={21} aria-hidden /> Bu bosqichda lid yo‘q</div>}
          {total > leads.length && <button type="button" className="crm-lead-more" onClick={() => onStage(stage)}>Barcha {total} ta lid <ArrowRight size={14} aria-hidden /></button>}
        </div>
      </section>
    ))}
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
