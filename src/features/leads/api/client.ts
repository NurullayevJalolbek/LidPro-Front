import "server-only";

import { getSessionToken } from "@/features/auth/api/session";
import { managementRequest } from "@/features/management/api/client";
import type { Outcome } from "@/features/management/types";
import { formatDateTime } from "@/lib/utils";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { LeadFilters } from "../schemas";
import type { Column, LeadDetails, LeadList, LeadResult, MetaSettings, Options } from "../types";

export const leadPath = (center: number) => "/centers/" + center + "/leads";
export const metaPath = (center: number) => "/centers/" + center + "/lead-integrations/meta";

export const leadOptions = (center: number) => managementRequest<Options>(leadPath(center) + "/options");
export const leadDetails = (center: number, id: number) => managementRequest<LeadDetails>(leadPath(center) + "/" + id);
export const metaSettings = (center: number) => managementRequest<MetaSettings>(metaPath(center));

export async function leadResults(center: number, filters: LeadFilters): Promise<Outcome<LeadResult>> {
  const token = await getSessionToken();
  if (!token) return { ok: false, status: 401, message: "Qayta tizimga kiring." };
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key === "only_stages") {
      for (const stage of filters.only_stages ?? []) query.append("only_stages[]", stage);
      continue;
    }
    if (key === "column_pages") {
      for (const [stage, page] of Object.entries(filters.column_pages ?? {})) {
        query.set("column_pages[" + stage + "]", String(page));
      }
      continue;
    }
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const path = leadPath(center) + "?" + query.toString();
  try {
    if (filters.view === "list") {
      return { ok: true, data: { kind: "list", list: await apiRequest<LeadList>(path, { token }) } };
    }
    const board = await apiRequest<{ data: Column[] }>(path, { token });
    // Keep the initial HTML and hydration identical across different ICU locales.
    const columns = board.data.map(column => ({
      ...column, leads: column.leads.map(lead => ({ ...lead, received_label: formatDateTime(lead.received_at) })),
    }));
    return { ok: true, data: { kind: "board", columns } };
  } catch (error) {
    return { ok: false, status: error instanceof ApiError ? error.status : 503, message: "Lidlar ro‘yxatini yuklab bo‘lmadi." };
  }
}
