"use client";

import { CalendarDays, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { RequiredMark } from "@/components/ui/required-mark";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StatusToast, type StatusNotice } from "@/components/ui/status-toast";
import { PositionType, positionTypeLabels } from "@/constants/enums";
import { useNetworkStatus } from "@/features/network/components/network-status-provider";
import { formatDateTime } from "@/lib/utils";
import { useManagement, useManagementSave } from "../hooks/use-management";
import type { Position } from "../types";
import { FailureNotice, fieldMessage, ManagementForm, TextField, value } from "./form-controls";
import { ListFilter, matchesSearch, type Filters } from "./list-filter";
import { SidePanel } from "./side-panel";
import { CrmSelect } from "./selection-controls";
import { buttonClass, primaryButtonClass } from "./styles";

const typeOptions = Object.values(PositionType).map((type) => ({ value: type, label: positionTypeLabels[type] }));

export function Positions({ center, initial }: { center: number; initial: Position[] }) {
  const query = useManagement(center, "positions", { ok: true, data: initial });
  const remove = useManagementSave(center);
  const offline = useNetworkStatus().status === "offline";
  const [filters, setFilters] = useState<Filters>({});
  const [editor, setEditor] = useState<Position | "new" | null>(null);
  const [removal, setRemoval] = useState<Position | null>(null);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const refresh = useRef<HTMLButtonElement>(null);
  const dismissNotice = useCallback(() => setNotice(null), []);
  const positions = query.data?.ok ? query.data.data : [];
  const visible = positions.filter((position) =>
    matchesSearch(filters.search, position.name) && (!filters.type || position.type === filters.type));

  function confirmRemoval() {
    if (!removal || remove.isPending || offline || !navigator.onLine) return;
    const position = removal;
    remove.mutate({ operation: "deletePosition", id: position.id }, {
      onSuccess(result) {
        setRemoval(null);
        if (result.ok) {
          setNotice({ tone: "success", title: "Lavozim o‘chirildi", message: position.name });
          requestAnimationFrame(() => refresh.current?.focus());
          return;
        }
        setNotice({
          tone: result.status === 422 || result.status === 404 ? "warning" : "error",
          title: "Lavozimni o‘chirib bo‘lmadi",
          message: fieldMessage(result, "position") ?? result.message,
        });
        if (result.status === 422 || result.status === 404) void query.refetch();
      },
      onError() {
        setRemoval(null);
        setNotice({ tone: "error", title: "Lavozimni o‘chirib bo‘lmadi", message: "So‘rovni yuborib bo‘lmadi. Qayta urinib ko‘ring." });
      },
    });
  }

  return (
    <>
      <section className="crm-panel crm-settings-table">
        <div className="crm-settings-toolbar">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight">Lavozimlar</h2>
            <ListFilter value={filters} onChange={setFilters} placeholder="Lavozim nomi"
              fields={[{ name: "type", label: "Turi", options: typeOptions }]} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryButtonClass} disabled={!query.data?.ok}
              aria-haspopup="dialog" onClick={() => setEditor("new")}>
              <Plus size={16} aria-hidden="true" /> Yangi lavozim
            </button>
            <button ref={refresh} type="button" className={buttonClass} aria-label="Ro‘yxatni yangilash" title="Ro‘yxatni yangilash"
              aria-busy={query.isFetching} onClick={() => void query.refetch()} disabled={offline || query.isFetching}>
              <RefreshCw size={16} className={query.isFetching ? "motion-safe:animate-spin" : undefined} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="crm-settings-records">
          {query.data?.ok === false && <FailureNotice failure={query.data} />}
          {query.data?.ok && (visible.length ? (
            <div className="crm-employee-table-scroll" role="region" aria-label="Lavozimlar ro‘yxati" tabIndex={0}>
              <table className="crm-employee-table crm-position-table">
                <thead>
                  <tr>
                    <th scope="col" className="crm-table-number" aria-label="Tartib raqami">#</th><th scope="col">Lavozim</th><th scope="col">Turi</th>
                    <th scope="col">Xodimlar</th><th scope="col">Yaratilgan sana</th><th scope="col">Amallar</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((position, index) => (
                    <tr key={position.id}>
                      <td className="crm-table-number">{index + 1}</td>
                      <th scope="row">{position.name}</th>
                      <td><span className="crm-employee-tag">{positionTypeLabels[position.type]}</span></td>
                      <td className="tabular-nums">{position.staff_count}</td>
                      <td className="crm-muted whitespace-nowrap tabular-nums">
                        <time dateTime={position.created_at} className="inline-flex items-center gap-2">
                          <CalendarDays size={15} aria-hidden="true" />{formatDateTime(position.created_at)}
                        </time>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button type="button" className="crm-icon-button" aria-label={position.name + " — tahrirlash"} title="Tahrirlash"
                            aria-haspopup="dialog" onClick={() => setEditor(position)}><Pencil size={16} aria-hidden="true" /></button>
                          <button type="button" className="crm-icon-button crm-employee-icon crm-employee-remove" aria-label={position.name + " — o‘chirish"} title="O‘chirish"
                            aria-haspopup="dialog" onClick={() => setRemoval(position)}><Trash2 size={16} aria-hidden="true" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon="team" filtered={positions.length > 0}
            details={positions.length ? "Filtrga mos lavozim topilmadi." : "Bu markazda hali lavozim qo‘shilmagan."}
            action={positions.length ? <button className={buttonClass} type="button" onClick={() => setFilters({})}>Filtrni tozalash</button> : undefined} />)}
        </div>
      </section>
      {editor && <PositionEditor center={center} position={editor === "new" ? undefined : editor} onClose={() => setEditor(null)} />}
      {removal && (
        <ConfirmDialog title="Lavozimni o‘chirasizmi?" pending={remove.isPending} blocked={offline || removal.staff_count > 0}
          onCancel={() => setRemoval(null)} onConfirm={confirmRemoval}
          blockedMessage={removal.staff_count > 0 ? "Avval bu lavozimga biriktirilgan xodimlarning lavozimini o‘zgartiring." : undefined}>
          <p><strong>{removal.name}</strong> lavozimi markaz ro‘yxatidan olib tashlanadi.</p>
        </ConfirmDialog>
      )}
      {notice && <StatusToast notice={notice} onDismiss={dismissNotice} />}
    </>
  );
}

function PositionEditor({ center, position, onClose }: { center: number; position?: Position; onClose: () => void }) {
  const typeErrorId = useId();
  return (
    <SidePanel title={position ? "Lavozimni tahrirlash" : "Yangi lavozim"} onClose={onClose}>
      <ManagementForm center={center} onSaved={onClose} collect={(form) => {
        const input = { name: value(form, "name"), type: value(form, "type") as PositionType };
        return position ? { operation: "updatePosition", id: position.id, input } : { operation: "createPosition", input };
      }}>
        {(failure) => {
          const error = fieldMessage(failure, "type");
          return (
            <>
              <TextField name="name" label="Lavozim nomi" value={position?.name} failure={failure} required />
              <label className="text-sm font-medium">
                Turi<RequiredMark />
                <CrmSelect name="type" defaultValue={position?.type ?? ""} required aria-invalid={Boolean(error)}
                  aria-describedby={error ? typeErrorId : undefined} className="mt-1.5">
                  <option value="">Turini tanlang</option>
                  {typeOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </CrmSelect>
                {error && <span id={typeErrorId} className="crm-error-text mt-1 block text-xs">{error}</span>}
              </label>
            </>
          );
        }}
      </ManagementForm>
    </SidePanel>
  );
}
