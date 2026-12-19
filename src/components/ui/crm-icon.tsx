import type { ReactNode } from "react";

const icons = {
  refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.7 8a7 7 0 0 1 11.5-2L20 9M4 15l2.8 3a7 7 0 0 0 11.5-2" /></>,
  edit: <path d="m5 15 11-11 4 4L9 19l-5 1 1-5ZM14 6l4 4" />,
  filter: <path d="M4 5h16l-6 7v5l-4 2v-7z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 21v-7h6v7" /></>,
  leads: <><path d="M3 7h18M6 3v4m12-4v4" /><rect x="3" y="5" width="18" height="16" rx="3" /><circle cx="12" cy="12" r="2" /><path d="M8 18a4 4 0 0 1 8 0" /></>,
  students: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M17 3.1a4 4 0 0 1 0 7.8" /><circle cx="9" cy="7" r="4" /></>,
  building: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1m-5 6v-3h4v3" /></>,
  schedule: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 3v3m8-3v3M8 9v12m4-8h5m-5 4h3" /></>,
  groups: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m-12 6 2 2 4-4" /></>,
  payments: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18M7 15h4" /></>,
  team: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a19 19 0 0 0 18 0m-9 1v3" /></>,
  chart: <><path d="M3 3v18h18m-15-5 5-5 4 3 6-7m-5 0h5v5" /></>,
  settings: <><path d="M4 7h16M4 17h16" /><circle cx="8" cy="7" r="2.5" fill="var(--icon-fill, var(--crm-surface))" /><circle cx="16" cy="17" r="2.5" fill="var(--icon-fill, var(--crm-surface))" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" /></>,
  moon: <path d="M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z" />,
  bell: <><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  up: <><path d="M4 16 10 10l4 4 6-8m-5 0h5v5" /></>,
  wallet: <><path d="M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2M3 7h15" /><path d="M17 9h4v7h-4a3.5 3.5 0 0 1 0-7Z" /></>,
} satisfies Record<string, ReactNode>;

export type CrmIconName = keyof typeof icons;

export function CrmIcon({ name, className }: { name: CrmIconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className ?? "size-5"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}
