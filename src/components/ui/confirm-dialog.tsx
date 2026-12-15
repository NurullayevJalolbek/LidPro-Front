"use client";

import { Archive, LoaderCircle, Trash2, Unplug, X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import "./crm-feedback.css";

export function ConfirmDialog({ title, children, pending, blocked, blockedMessage, variant = "delete", onCancel, onConfirm }: {
  title: string; children: ReactNode; pending: boolean; blocked: boolean; blockedMessage?: string; variant?: "delete" | "archive" | "disconnect";
  onCancel: () => void; onConfirm: () => void;
}) {
  const { icon: Icon, label, pendingLabel } = {
    archive: { icon: Archive, label: "Arxivlash", pendingLabel: "Arxivlanmoqda…" },
    delete: { icon: Trash2, label: "Ha, o‘chirish", pendingLabel: "O‘chirilmoqda…" },
    disconnect: { icon: Unplug, label: "To‘xtatish", pendingLabel: "To‘xtatilmoqda…" },
  }[variant];
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element?.showModal();
    return () => {
      element?.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} role="alertdialog" className="crm-confirm-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}
      aria-busy={pending} onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}>
      <div className="crm-confirm-body">
        <header className="crm-confirm-header">
          <span className="crm-confirm-icon"><Icon size={22} aria-hidden="true" /></span>
          <h2 id={titleId} className="text-lg font-bold tracking-tight">{title}</h2>
          <button type="button" className="crm-toast-dismiss" aria-label="Tasdiqlash oynasini yopish"
            disabled={pending} onClick={onCancel}><X size={18} aria-hidden="true" /></button>
        </header>
        <div id={descriptionId} className="crm-muted grid gap-3 text-sm leading-relaxed">
          <div className="space-y-2">{children}</div>
          {blocked
            ? <p className="crm-confirm-note" role="status">{blockedMessage ?? "Aloqa tiklangach amalni tasdiqlashingiz mumkin."}</p>
            : variant === "delete" && <p className="crm-confirm-note">Bu amalni ortga qaytarib bo‘lmaydi.</p>}
        </div>
      </div>
      <footer className="crm-confirm-footer">
        <button type="button" className="crm-action rounded-xl px-3.5 py-2 text-sm font-semibold" onClick={onCancel}
          disabled={pending} autoFocus>Bekor qilish</button>
        <button type="button" className="crm-confirm-danger inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold"
          disabled={pending || blocked} onClick={onConfirm}>
          {pending ? <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" /> : <Icon size={16} aria-hidden="true" />}
          {pending ? pendingLabel : label}
        </button>
      </footer>
    </dialog>
  );
}
