"use client";

import Link from "next/link";
import { Activity, ArrowUpRight, Check, Clipboard, Link2, Pencil, Plus, RefreshCw, Unplug, Webhook } from "lucide-react";
import { pipelineStages } from "./pipeline-tools";
import { useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RequiredMark } from "@/components/ui/required-mark";
import { StatusToast, type StatusNotice } from "@/components/ui/status-toast";
import { routes } from "@/constants/routes";
import { FailureNotice, TextField, value } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { formatDateTime } from "@/lib/utils";
import { useLeadMutation, useMetaSettings } from "../hooks/use-leads";
import type { MetaConnection, MetaSettings, Pipeline } from "../types";
import { FieldError, PipelineEditor } from "./lead-dialogs";
import "./leads.css";

export function MetaIntegrations({ center, initial }: { center: number; initial: MetaSettings }) {
  const query = useMetaSettings(center, initial);
  const mutation = useLeadMutation(center);
  const data = query.data?.ok ? query.data.data : initial;
  const { browserOffline: offline } = useNetworkStatus();
  const [editor, setEditor] = useState<MetaConnection | "new" | null>(null);
  const [pipelineEditor, setPipelineEditor] = useState<Pipeline | "new" | null>(null);
  const [disconnect, setDisconnect] = useState<MetaConnection | null>(null);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const busy = mutation.isPending || offline;
  const canConnect = data.configured && data.branches.some((branch) => branch.is_active) && !offline;

  function connectionAction(kind: "disconnect" | "retry", id: number) {
    if (busy) return;
    mutation.mutate({ kind, id }, {
      onSuccess(result) {
        setDisconnect(null);
        setNotice(result.ok ? { tone: "success", title: kind === "disconnect" ? "Ulanish to‘xtatildi" : "Qayta ishlashga qo‘yildi", message: "" }
          : { tone: "error", title: "Amal bajarilmadi", message: result.message });
      },
      onError() { setDisconnect(null); setNotice({ tone: "error", title: "So‘rov bajarilmadi", message: "" }); },
    });
  }

  async function copyCallback() {
    try {
      await navigator.clipboard.writeText(data.callback_url);
      setNotice({ tone: "success", title: "Webhook manzili nusxalandi", message: "" });
    } catch {
      setNotice({ tone: "warning", title: "Manzilni qo‘lda nusxalang", message: "" });
    }
  }

  return <div className="grid gap-4">
    {query.data?.ok === false && <FailureNotice failure={query.data} />}
    <section className="crm-panel crm-meta-panel">
      <header className="crm-meta-header">
        <div className="crm-meta-channel-icons" aria-hidden><Webhook size={23} /></div>
        <div>
          <h2>Meta Lead Ads</h2>
          <p>Facebook va Instagram Instant Form so‘rovlari tanlangan doskadagi «Yangi lidlar»ga tushadi.</p>
        </div>
        <Link href={routes.leads + "?center=" + center} className={buttonClass}>Lidlarni ochish <ArrowUpRight size={16} aria-hidden /></Link>
      </header>
      <div className="crm-meta-setup">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">Webhook manzili</h3>
          <span className="crm-lead-source" data-source={data.configured ? "facebook" : "manual"}>{data.configured ? "Server sozlangan" : "Server sozlanmagan"}</span>
        </div>
        <div className="flex items-stretch gap-2">
          <input aria-label="Webhook manzili" readOnly value={data.callback_url} className="crm-input min-w-0 flex-1 rounded-xl p-2.5 font-mono text-xs" />
          <button type="button" className={buttonClass} aria-label="Webhook manzilini nusxalash" title="Nusxalash" onClick={copyCallback}><Clipboard size={17} aria-hidden /></button>
        </div>
        <ol className="crm-meta-steps">
          <li>Meta Developers’da <strong>Webhooks → Page → leadgen</strong> ni sozlang. Callback URL va serverdagi Verify Token’ni kiriting.</li>
          <li>Facebook Page uchun <strong>Page access token</strong> oling. Page va Instant Form’ni shu ish maydonidagi doska va filialga ulang.</li>
          <li>Meta sinov vositasidan forma yuboring. Shu yerda oxirgi signalni va Lidlar bo‘limida yozuvni tekshiring.</li>
        </ol>
        <a className="crm-meta-doc-link" href="https://developers.facebook.com/tools/lead-ads-testing/" target="_blank" rel="noreferrer">Meta Lead Ads Testing Tool <ArrowUpRight size={15} aria-hidden /></a>
      </div>
    </section>
    <section className="crm-panel crm-meta-panel">
      <div className="crm-meta-list-header">
        <h2>Ulangan sahifalar</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass} aria-label="Ulanish holatini yangilash" title="Yangilash" disabled={offline || query.isFetching}
            onClick={() => void query.refetch()}><RefreshCw size={16} aria-hidden /></button>
          <button type="button" className={primaryButtonClass} disabled={!canConnect} onClick={() => setEditor("new")}><Plus size={17} aria-hidden /> Sahifa ulash</button>
        </div>
      </div>
      {!data.branches.some(({ is_active }) => is_active) && <p className="crm-muted text-sm">Ulanish uchun ish maydonida faol filial bo‘lishi kerak.</p>}
      {!data.connections.length ? <div className="crm-meta-empty"><Link2 size={26} aria-hidden /><p>Hali Meta sahifasi ulanmagan</p></div>
        : <ul className="grid gap-3">
          {data.connections.map((connection) => (
            <li key={connection.id} className="crm-meta-connection">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold">{connection.page_name}</h3>
                  <p className="crm-muted mt-1 break-words text-xs">Page {connection.page_id} · {connection.form_id ? "Forma " + connection.form_id : "Barcha formalar"}</p>
                </div>
                <span className="crm-lead-source" data-source={connection.enabled ? "facebook" : "manual"}>{connection.enabled ? "Ulangan" : "To‘xtatilgan"}</span>
              </div>
              <dl className="crm-lead-details">
                <div><dt>Savdo doskasi</dt><dd>{data.pipelines.find(({ id }) => id === connection.pipeline_id)?.name ?? "—"}</dd></div>
                <div><dt>Filial</dt><dd>{data.branches.find(({ id }) => id === connection.branch_id)?.name ?? "—"}</dd></div>
                <div><dt>Oxirgi signal</dt><dd>{connection.last_received_at ? formatDateTime(connection.last_received_at) : "Hali kelmagan"}</dd></div>
                <div><dt>Qayta ishlash</dt><dd>{connection.pending_count} ta navbatda · {connection.failed_count} ta yakuniy xato</dd></div>
              </dl>
              {connection.last_error && <p className="crm-error-text flex items-start gap-2 text-sm"><Activity size={16} aria-hidden /> {connection.last_error}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={buttonClass} disabled={!canConnect || busy} onClick={() => setEditor(connection)}>
                  <Check size={15} aria-hidden /> {connection.enabled ? "Ulanishni yangilash" : "Qayta ulash"}
                </button>
                {connection.enabled && connection.last_error && <button type="button" className={buttonClass} disabled={busy} onClick={() => connectionAction("retry", connection.id)}>Qayta ishlash</button>}
                {connection.enabled && <button type="button" className={buttonClass} disabled={busy} onClick={() => setDisconnect(connection)}>
                  <Unplug size={15} aria-hidden /> To‘xtatish
                </button>}
              </div>
            </li>
          ))}
        </ul>}
    </section>
    <section className="crm-panel crm-meta-panel" id="savdo-doskalari">
      <header className="crm-meta-list-header">
        <h2>Savdo doskalari</h2>
        <button type="button" className={primaryButtonClass} disabled={offline} onClick={() => setPipelineEditor("new")}>
          <Plus size={17} aria-hidden /> Yangi doska
        </button>
      </header>
      <ul className="grid gap-2">
        {data.pipelines.map((pipeline) => (
          <li key={pipeline.id} className="crm-meta-connection">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{pipeline.name}</h3>
                <p className="crm-muted mt-1 break-words text-xs">
                  {pipelineStages(data.stages, pipeline).map(({ label }) => label).join(" · ")}
                </p>
              </div>
              <button type="button" className={buttonClass} aria-label={pipeline.name + " — doskani sozlash"}
                disabled={offline} onClick={() => setPipelineEditor(pipeline)}><Pencil size={15} aria-hidden /> Sozlash</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
    {pipelineEditor && <PipelineEditor center={center} pipeline={pipelineEditor === "new" ? undefined : pipelineEditor} stages={data.stages}
      onClose={() => setPipelineEditor(null)}
      onSaved={() => { setPipelineEditor(null); setNotice({ tone: "success", title: "Doska saqlandi", message: "" }); }} />}
    {editor && <ConnectionEditor center={center} current={editor === "new" ? undefined : editor} data={data}
      onClose={() => setEditor(null)} onSaved={() => { setEditor(null); setNotice({ tone: "success", title: "Meta sahifasi ulandi", message: "" }); }} />}
    {disconnect && <ConfirmDialog title="Lid qabul qilishni to‘xtatasizmi?" variant="disconnect" pending={mutation.isPending} blocked={offline}
      onCancel={() => setDisconnect(null)} onConfirm={() => connectionAction("disconnect", disconnect.id)}>
      <p>{disconnect.page_name} sahifasidan kelgan yangi lidlarni LidPro qabul qilishni to‘xtatadi.</p>
    </ConfirmDialog>}
    {notice && <StatusToast notice={notice} onDismiss={() => setNotice(null)} />}
  </div>;
}

function ConnectionEditor({ center, current, data, onClose, onSaved }: {
  center: number; current?: MetaConnection; data: MetaSettings; onClose: () => void; onSaved: () => void;
}) {
  const mutation = useLeadMutation(center);
  const failure = mutation.data?.ok === false ? mutation.data : null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate({ kind: "connect", input: {
      page_id: value(form, "page_id"), form_id: value(form, "form_id").trim() || null,
      pipeline_id: Number(value(form, "pipeline_id")), branch_id: Number(value(form, "branch_id")), page_token: value(form, "page_token"),
    } }, { onSuccess(result) { if (result.ok) onSaved(); } });
  }

  return <SidePanel title={current ? "Meta ulanishini yangilash" : "Meta sahifasini ulash"} onClose={onClose} preventClose={mutation.isPending}>
    <form onSubmit={submit} className="grid gap-4">
      {failure && <FailureNotice failure={failure} />}
      {mutation.isError && <p className="crm-error-text" role="alert">So‘rovni yuborib bo‘lmadi.</p>}
      <label className="crm-filter-field"><span>Facebook Page ID<RequiredMark /></span>
        <input name="page_id" className="crm-input rounded-xl p-2.5" required defaultValue={current?.page_id}
          readOnly={Boolean(current)} inputMode="numeric" pattern="[0-9]{1,40}" />
        <FieldError failure={failure} name="page_id" />
      </label>
      <label className="crm-filter-field">Instant Form ID
        <input name="form_id" className="crm-input rounded-xl p-2.5" defaultValue={current?.form_id ?? ""} inputMode="numeric" pattern="[0-9]{1,40}" />
        <span className="crm-muted text-xs">Bo‘sh qoldirsangiz, shu sahifadagi barcha formalardan lid olinadi.</span>
        <FieldError failure={failure} name="form_id" />
      </label>
      <TextField name="page_token" label="Page access token" type="password" required failure={failure} />
      <label className="crm-filter-field"><span>Savdo doskasi<RequiredMark /></span>
        <CrmSelect name="pipeline_id" required defaultValue={current?.pipeline_id ?? data.pipelines[0]?.id ?? ""}>
          <option value="">Doskani tanlang</option>
          {data.pipelines.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </CrmSelect>
        <FieldError failure={failure} name="pipeline_id" />
      </label>
      <label className="crm-filter-field"><span>Filial<RequiredMark /></span>
        <CrmSelect name="branch_id" required defaultValue={current?.branch_id ?? ""}>
          <option value="">Filialni tanlang</option>
          {data.branches.filter(({ is_active }) => is_active).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </CrmSelect>
        <FieldError failure={failure} name="branch_id" />
      </label>
      <div><button type="submit" className={primaryButtonClass} disabled={mutation.isPending}>{mutation.isPending ? "Meta tekshirilmoqda…" : "Tekshirish va ulash"}</button></div>
    </form>
  </SidePanel>;
}
