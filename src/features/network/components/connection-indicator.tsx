"use client";

import { Wifi, WifiLow, WifiOff } from "lucide-react";
import { useId, useState } from "react";
import { useNetworkStatus } from "./network-status-provider";
import "./connection.css";

const appearance = {
  checking: {
    icon: Wifi,
    label: "Tekshirilmoqda",
    description: "Internet aloqasi tekshirilmoqda.",
  },
  online: {
    icon: Wifi,
    label: "Aloqa yaxshi",
    description: "Internet aloqasi barqaror ishlamoqda.",
  },
  slow: {
    icon: WifiLow,
    label: "Internet sekin",
    description: "Internet tezligi pasaygan, ma’lumotlar sekinroq yuklanishi mumkin.",
  },
  offline: {
    icon: WifiOff,
    label: "Aloqa yo‘q",
    description: "CRM serveri bilan aloqa uzildi. Aloqa tiklangach, saqlash davom etadi.",
  },
  restored: {
    icon: Wifi,
    label: "Aloqa tiklandi",
    description: "Aloqa qayta tiklandi. O‘zgarishlarni saqlashingiz mumkin.",
  },
} as const;

export function ConnectionIndicator() {
  const { status, browserOffline } = useNetworkStatus();
  const tooltipId = useId();
  const [dismissed, setDismissed] = useState(false);
  const { icon: Icon, label, description } = appearance[status];

  return (
    <span
      className="crm-connection-chip"
      data-status={status}
      data-tooltip-dismissed={dismissed}
      role="group"
      tabIndex={0}
      aria-label={label}
      aria-describedby={tooltipId}
      onFocus={() => setDismissed(false)}
      onPointerEnter={() => setDismissed(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setDismissed(true);
      }}
    >
      <Icon className="crm-connection-icon" aria-hidden="true" />
      <span className="crm-connection-label" role="status" aria-atomic="true">{label}</span>
      <span className="crm-connection-tooltip" role="tooltip" id={tooltipId}>
        {status === "offline" && browserOffline
          ? "Qurilmangiz internetga ulanmagan. Aloqa tiklangach, saqlashingiz mumkin."
          : description}
      </span>
    </span>
  );
}
