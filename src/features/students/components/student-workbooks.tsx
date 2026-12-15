"use client";
import { useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { RequiredMark } from "@/components/ui/required-mark";
import { StatusToast, type StatusNotice } from "@/components/ui/status-toast";
import { FailureNotice } from "@/features/management/components/form-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import type { Failure } from "@/features/management/types";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { workbookRequest } from "../api/workbook";
import type { Filters } from "../schemas";

export function StudentWorkbooks({ center, filters, archived }: { center: number; filters: Filters; archived: boolean }) {
  const cache = useQueryClient();
  const offline = useNetworkStatus().status === "offline";
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string>();
  const [failure, setFailure] = useState<Failure>();
  const [notice, setNotice] = useState<StatusNotice>();

  async function run(operation: "export" | "template" | "import", file?: File) {
    if (busy || offline || !navigator.onLine) return;
    setBusy(operation);
    setFailure(undefined);
    const result = await workbookRequest(center, operation, operation === "export" ? filters : {}, file);
    setBusy(undefined);
    if (!result.ok) {
      if (operation === "import") setFailure(result);
      else setNotice({ tone: "error", title: "Yuklab bo‘lmadi", message: result.message });
      return;
    }
    if (result.data instanceof Blob) {
      const url = URL.createObjectURL(result.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = operation === "template" ? "oquvchilar-shablon.xlsx" : "oquvchilar.xlsx";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else {
      setOpen(false);
      setNotice({ tone: "success", title: "Import tugadi", message: result.data.created + " ta o‘quvchi qo‘shildi." });
      await cache.invalidateQueries({ queryKey: ["students", center] });
    }
  }

  return (
    <>
      {!archived && <>
        <button className={buttonClass} type="button" disabled={Boolean(busy) || offline} onClick={() => void run("template")}>
          <FileSpreadsheet size={16} aria-hidden /> Import shabloni
        </button>
        <button className={buttonClass} type="button" disabled={Boolean(busy) || offline} onClick={() => { setFailure(undefined); setOpen(true); }}>
          <Upload size={16} aria-hidden /> Import
        </button>
      </>}
      <button className={buttonClass} type="button" disabled={Boolean(busy) || offline} onClick={() => void run("export")}>
        <Download size={16} aria-hidden /> Excel eksporti
      </button>
      {open && (
        <SidePanel title="Excel orqali import" onClose={() => { if (!busy) setOpen(false); }} preventClose={Boolean(busy)}>
          <form className="grid gap-4" onSubmit={(event) => {
            event.preventDefault();
            const file = new FormData(event.currentTarget).get("file");
            if (file instanceof File) void run("import", file);
          }}>
            <p className="crm-muted text-sm">Shablonning «O‘quvchilar» varag‘iga ism, familiya va filialni kiriting. Viloyat hamda tuman ixtiyoriy. Bitta XLSX fayl 5 MB dan oshmasligi va 500 tagacha o‘quvchi bo‘lishi kerak.</p>
            {failure && <div>
              <FailureNotice failure={failure} />
              {failure.errors && <ul className="crm-error-text mb-2 grid max-h-64 list-disc gap-1 overflow-auto ps-5 text-sm">
                {Object.entries(failure.errors).flatMap(([field, messages]) => messages.map((message, index) => <li key={field + index}>{message}</li>))}
              </ul>}
            </div>}
            <label className="crm-filter-field">
              <span>Excel fayli<RequiredMark /></span>
              <input type="file" name="file" required accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="crm-employee-file" disabled={Boolean(busy)} />
            </label>
            <button type="submit" className={primaryButtonClass} disabled={Boolean(busy) || offline}>{busy ? "Import qilinmoqda…" : "Import qilish"}</button>
          </form>
        </SidePanel>
      )}
      {notice && <StatusToast notice={notice} onDismiss={() => setNotice(undefined)} />}
    </>
  );
}
