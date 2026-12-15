"use client";

import { CircleAlert, CircleCheck, TriangleAlert, X } from "lucide-react";
import { useEffect, useRef } from "react";
import "./crm-feedback.css";

const icons = { success: CircleCheck, warning: TriangleAlert, error: CircleAlert };

export type StatusNotice = {
  tone: keyof typeof icons;
  title: string;
  message: string;
};

export function StatusToast({ notice, onDismiss }: { notice: StatusNotice; onDismiss: () => void }) {
  const dismissButton = useRef<HTMLButtonElement>(null);
  const { tone, title, message } = notice;
  const Icon = icons[tone];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const button = dismissButton.current;
      if (!button?.matches(":focus, :hover") && !button?.parentElement?.matches(":hover")) onDismiss();
    }, tone === "success" ? 6_000 : 9_000);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss, tone]);

  return (
    <div className="crm-status-toast" data-tone={tone}>
      <Icon className="crm-toast-icon" size={18} aria-hidden="true" />
      <div role={tone === "error" ? "alert" : "status"} aria-atomic="true" className="min-w-0">
        <p className="text-sm font-bold">{title}</p>
        <p className="crm-muted mt-1 break-words text-sm">{message}</p>
      </div>
      <button ref={dismissButton} type="button" className="crm-toast-dismiss" onClick={onDismiss} aria-label="Bildirishnomani yopish">
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
