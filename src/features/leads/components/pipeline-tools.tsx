"use client";

import { CrmCheckbox } from "@/features/management/components/selection-controls";
import { useState, useRef, useEffect } from "react";
import { Download, Check, ChevronLeft, ChevronRight } from "lucide-react";
import type { StatusNotice } from "@/components/ui/status-toast";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import { readLeadResults } from "../api/actions";
import { LeadStage, sourceLabels } from "../enums";
import type { LeadFilters } from "../schemas";
import type { Options, Pipeline, StageOption } from "../types";

export function pipelineStages(defaults: StageOption[], pipeline?: Pipeline): StageOption[] {
  return (pipeline?.layout?.order ?? defaults.map(s => s.id)).map(id => ({
    id, label: pipeline?.stage_labels?.[id] || defaults.find(s => s.id === id)?.label || id,
    color: pipeline?.layout?.colors?.[id],
  }));
}

const palette = [
  "#6985ff", "#4387ca", "#efa737", "#29b884", "#8792ac", "#a978f7", "#e87097", "#e15151",
  "#f97316", "#facc15", "#84cc16", "#16a34a", "#0d9488", "#06b6d4", "#0284c7", "#2563eb",
  "#4338ca", "#7c3aed", "#c026d3", "#db2777", "#be123c", "#92400e", "#64748b", "#334155",
];

export function StageEditor({ inboxUsers, options, stage, stages, busy, accept, onSave, onClose }: {
  stage?: StageOption; stages: StageOption[]; busy: boolean; accept: string;
  inboxUsers: number[] | null; options: Options;
  onSave: (next: StageOption[], target: string, users?: number[]) => void; onClose: () => void;
}) {
  const [name, setName] = useState(stage?.label ?? "");
  const [color, setColor] = useState(stage?.color?.toLowerCase() ?? palette[Object.values<string>(LeadStage).indexOf(stage?.id ?? "")] ?? palette[5]);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const current = strip.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, []);
  const [target, setTarget] = useState(stage?.id === accept);
  const inbox = stage?.id === LeadStage.Inbox;
  const staff = [...new Map(options.branches.filter(b => b.is_active).flatMap(b => b.assignees)
    .filter(person => person.id !== options.inbox_owner_id).map(person => [person.id, person])).values()];
  const duplicate = !inbox && stages.some(s => s.id !== stage?.id && s.label.toLowerCase() === name.trim().toLowerCase());

  return <SidePanel title={stage ? "Voronkani tahrirlash" : "Yangi voronka"} onClose={onClose} preventClose={busy}>
    <form className="grid grid-cols-1 gap-5" onSubmit={event => {
      event.preventDefault();
      if (busy || duplicate || !name.trim()) return;
      const id = stage?.id ?? "s_" + Array.from(crypto.getRandomValues(new Uint8Array(8)), n => n.toString(16).padStart(2, "0")).join("");
      const item = { id, label: name.trim(), color };
      const next = stages.filter(s => s.id !== id);
      next.splice(inbox ? 0 : Number(new FormData(event.currentTarget).get("position")), 0, item);
      const users = inbox && inboxUsers ? new FormData(event.currentTarget).getAll("staff").map(Number) : undefined;
      onSave(next, target ? id : accept, users);
    }}>
      <label className="crm-filter-field">Voronka nomi
        <input className="crm-input rounded-lg p-3" required readOnly={inbox} autoFocus={!inbox} maxLength={60} placeholder="Masalan, Sinov darsi"
          value={name} onChange={e => setName(e.target.value)} />
      </label>
      {inbox && inboxUsers && <fieldset className="grid gap-2 text-sm">
        <legend className="mb-2 font-semibold">Mas’ul xodimlar</legend>
        <p className="crm-muted">Instagram va Facebook lidlari shu yerga tushadi. Markaz egasi doim ko‘radi. Tanlangan xodimlar faqat o‘z filiallaridagi lidlarni CRM ruxsatlari doirasida ko‘radi.</p>
        <div className="grid max-h-52 gap-1 overflow-y-auto">
          {staff.map(person => <label key={person.id} className="flex cursor-pointer items-center gap-3 rounded-lg p-2">
            <CrmCheckbox name="staff" value={person.id} defaultChecked={inboxUsers.includes(person.id)} />
            {person.name}
          </label>)}
          {!staff.length && <p className="crm-muted">Faol filialga biriktirilgan xodim yo‘q.</p>}
        </div>
      </fieldset>}
      {duplicate && <p role="alert" className="crm-error-text">Bu nom allaqachon ishlatilgan.</p>}
      <fieldset className="min-w-0"><legend className="mb-2 text-sm">Rang</legend>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Oldingi ranglar" onClick={() => strip.current?.scrollBy({left:-200, behavior:"smooth"})}><ChevronLeft size={18} /></button>
          <div ref={strip} className="flex min-w-0 gap-2 overflow-x-auto p-1">
            {palette.map(c => <button type="button" key={c} aria-label={c} aria-pressed={color === c} onClick={() => setColor(c)}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full aria-pressed:outline-2 aria-pressed:outline-offset-2" style={{backgroundColor:c}}>
              {color === c && <Check className="text-white drop-shadow-md" strokeWidth={3} size={19} />}
            </button>)}
          </div>
          <button type="button" aria-label="Keyingi ranglar" onClick={() => strip.current?.scrollBy({left:200, behavior:"smooth"})}><ChevronRight size={18} /></button>
          <label className="relative size-8 shrink-0">
            <input className="size-full" type="color" aria-label="Boshqa rang" value={color} onChange={e => setColor(e.target.value)} />
            {!palette.includes(color) && <Check className="pointer-events-none absolute inset-0 m-auto text-white drop-shadow-md" size={18} />}
          </label>
        </div>
      </fieldset>
      {!inbox && <label className="crm-filter-field">Doska tartibi
        <select name="position" className="crm-input rounded-lg p-3" defaultValue={stage ? stages.findIndex(s => s.id === stage.id) : stages.length}>
          {stages.filter(s => s.id !== stage?.id).map((s, i) => <option key={s.id} value={i + 1}>{s.label}dan keyin</option>)}
        </select>
      </label>}
      {!inbox && <label className="flex items-center gap-2 text-sm">
        <CrmCheckbox checked={target} disabled={stage?.id === accept} onChange={e => setTarget(e.target.checked)} />
        Qabul qilingan va biriktirilgan lidlar shu voronkaga tushsin
      </label>}
      <div className="flex gap-2">
        <button className={primaryButtonClass} disabled={busy || duplicate || !name.trim()}>Saqlash</button>
        <button type="button" className={buttonClass} disabled={busy} onClick={onClose}>Bekor qilish</button>
      </div>
    </form>
  </SidePanel>;
}

function csvRow(values: (string | number | null)[]) {
  return values.map(value => {
    const text = String(value ?? "");
    const safe = /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(";");
}

export function ExportLeads({ center, filters, stages, disabled, onError }: {
  center: number; filters: LeadFilters; stages: StageOption[]; disabled: boolean; onError: (notice: StatusNotice) => void;
}) {
  const [loading, setLoading] = useState(false);
  async function download() {
    setLoading(true);
    try {
      const rows = [csvRow(["ID","Ism","Telefon","Email","Voronka","Mas’ul","Filial","Manba","Sana"])];
      const seen = new Set<number>();
      for (let page = 1; ; page++) {
        const result = await readLeadResults(center, { ...filters, view: "list", page, per_page: 100 });
        if (!result.ok || result.data.kind !== "list") throw new Error();
        const { data, meta } = result.data.list;
        for (const lead of data) {
          if (seen.has(lead.id)) continue;
          seen.add(lead.id);
          rows.push(csvRow([lead.id, lead.name, lead.phone, lead.email, stages.find(s => s.id === lead.stage)?.label ?? lead.stage,
            lead.assignee_name, lead.branch_name, sourceLabels[lead.source], lead.received_at]));
        }
        if (page >= meta.last_page) break;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.join("\r\n")], {type:"text/csv;charset=utf-8"}));
      link.download = "lidlar-" + filters.pipeline_id + ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      onError({tone:"error",title:"Eksport bajarilmadi",message:"Qayta urinib ko‘ring."});
    } finally {
      setLoading(false);
    }
  }
  return <button type="button" className={buttonClass} disabled={disabled || loading} onClick={download} title="Filtrlangan lidlarni CSV formatida yuklash">
    <Download size={16} />{loading ? "Yuklanmoqda…" : "CSV"}
  </button>;
}
