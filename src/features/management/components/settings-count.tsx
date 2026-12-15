"use client";

import { useManagement } from "../hooks/use-management";
import type { Outcome, SettingsCounts } from "../types";

const labels = { members: "xodim", branches: "filial" };

export function CountBadge({ count, kind }: { count: number; kind: keyof SettingsCounts }) {
  return <span className="crm-settings-count" aria-label={count + " ta " + labels[kind]}>{count}</span>;
}

export function SettingsCount({ center, initial, kind }: {
  center: number; initial: Outcome<SettingsCounts>; kind: keyof SettingsCounts;
}) {
  const query = useManagement(center, "settingsCounts", initial);
  const count = query.data?.ok ? query.data.data[kind] : null;
  return count === null ? null : <CountBadge count={count} kind={kind} />;
}
