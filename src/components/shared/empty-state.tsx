import type { ReactNode } from "react";
import { CrmIcon, type CrmIconName } from "@/components/ui/crm-icon";

export function EmptyState({ icon, filtered, details, action }: {
  icon: CrmIconName; filtered?: boolean; details?: string; action?: ReactNode;
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
      <span className="grid size-12 place-items-center rounded-2xl border border-[var(--crm-border)] bg-[var(--crm-hover)] text-[var(--crm-accent)]">
        <CrmIcon name={filtered ? "filter" : icon} className="size-[23px]" />
      </span>
      <div role="status" className="grid gap-1">
        <p className="font-semibold">{filtered ? "Ma’lumotlar topilmadi" : "Hozircha ma’lumotlar yo‘q"}</p>
        {details && <p className="crm-muted text-sm">{details}</p>}
      </div>
      {action}
    </div>
  );
}
