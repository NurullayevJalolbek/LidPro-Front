"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { StatusNotice } from "@/components/ui/status-toast";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import { readLeadResults } from "../api/actions";
import { LeadStage, sourceLabels } from "../enums";
import type { LeadFilters } from "../schemas";
import type { Pipeline, StageOption } from "../types";

export function pipelineStages(defaults: StageOption[], pipeline?: Pipeline): StageOption[] {
  return (pipeline?.layout?.order ?? defaults.map(s => s.id)).map(id => ({
    id, label: pipeline?.stage_labels?.[id] || defaults.find(s => s.id === id)?.label || id,
    color: pipeline?.layout?.colors?.[id],
  }));
}

const palette = ["#6985ff", "#4387ca", "#efa737", "#29b884", "#8792ac", "#a978f7", "#e87097"];

export function StageEditor({ stage, stages, busy, accept, onSave, onClose }: {
  stage?: StageOption; stages: StageOption[]; busy: boolean; accept: string;
  onSave: (next: StageOption[], target: string) => void; onClose: () => void;
}) {
  const [name, setName] = useState(stage?.label ?? "");
  const [color, setColor] = useState(stage?.color ?? palette[Object.values<string>(LeadStage).indexOf(stage?.id ?? "")] ?? palette[5]);
  const [target, setTarget] = useState(stage?.id === accept);
  const inbox = stage?.id === LeadStage.Inbox;
  const duplicate = stages.some(s => s.id !== stage?.id && s.label.toLowerCase() === name.trim().toLowerCase());

  return <SidePanel title={stage ? "Voronkani tahrirlash" : "Yangi voronka"} onClose={onClose} preventClose={busy}>
    <form className="grid gap-5" onSubmit={event => {
      event.preventDefault();
      if (busy || duplicate || !name.trim()) return;
      const id = stage?.id ?? "s_" + Array.from(crypto.getRandomValues(new Uint8Array(8)), n => n.toString(16).padStart(2, "0")).join("");
      const item = { id, label: name.trim(), color };
      const next = stages.filter(s => s.id !== id);
      next.splice(inbox ? 0 : Number(new FormData(event.currentTarget).get("position")), 0, item);
      onSave(next, target ? id : accept);
    }}>
      <label className="crm-filter-field">Voronka nomi
        <input className="crm-input rounded-lg p-3" required autoFocus maxLength={60} placeholder="Masalan, Sinov darsi"
          value={name} onChange={e => setName(e.target.value)} />
      </label>
      {duplicate && <p role="alert" className="crm-error-text">Bu nom allaqachon ishlatilgan.</p>}
      <fieldset><legend className="mb-2 text-sm">Rang</legend>
        <div className="flex flex-wrap items-center gap-3">
          {palette.map(c => <button type="button" key={c} aria-label={c} aria-pressed={color === c} onClick={() => setColor(c)}
            className="size-7 cursor-pointer rounded-full aria-pressed:outline-2 aria-pressed:outline-offset-2" style={{backgroundColor:c}} />)}
          <input type="color" aria-label="Boshqa rang" value={color} onChange={e => setColor(e.target.value)} />
        </div>
      </fieldset>
      {!inbox && <label className="crm-filter-field">Doska tartibi
        <select name="position" className="crm-input rounded-lg p-3" defaultValue={stage ? stages.findIndex(s => s.id === stage.id) : stages.length}>
          {stages.filter(s => s.id !== stage?.id).map((s, i) => <option key={s.id} value={i + 1}>{s.label}dan keyin</option>)}
        </select>
      </label>}
      {!inbox && <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={target} disabled={stage?.id === accept} onChange={e => setTarget(e.target.checked)} />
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
