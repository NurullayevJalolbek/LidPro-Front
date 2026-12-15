"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";

export function SidePanel({ title, children, onClose, wide = false, preventClose = false }: {
  title: string; children: ReactNode; onClose: () => void; wide?: boolean; preventClose?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const panel = dialog.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel?.showModal();
    return () => {
      if (panel?.open) panel.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={wide ? "crm-drawer crm-drawer-wide" : "crm-drawer"}
      aria-labelledby={titleId}
      onCancel={(event) => { if (preventClose) event.preventDefault(); }}
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onClick={(event) => { if (!preventClose && event.target === event.currentTarget) event.currentTarget.close(); }}
    >
      <div className="crm-drawer-inner">
        <header className="crm-drawer-header">
          <h2 id={titleId} className="text-xl font-bold tracking-tight">{title}</h2>
          <button type="button" className="crm-icon-button" aria-label="Panelni yopish" disabled={preventClose} onClick={() => dialog.current?.close()}>
            <CrmIcon name="close" />
          </button>
        </header>
        <div className="crm-drawer-body">{children}</div>
      </div>
    </dialog>
  );
}
