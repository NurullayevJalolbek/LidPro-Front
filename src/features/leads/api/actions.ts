"use server";

import { managementRequest } from "@/features/management/api/client";
import type { Failure, Outcome } from "@/features/management/types";
import { actionSchema, filtersSchema, id, type LeadFilters, type LeadAction } from "../schemas";
import { leadDetails, leadOptions, leadPath, leadResults, metaPath, metaSettings } from "./client";

const invalid: Failure = { ok: false, status: 422, message: "Maydonlarni tekshiring." };

export async function readLeadOptions(center: number) {
  return id.safeParse(center).success ? leadOptions(center) : invalid;
}
export async function readLeadDetails(center: number, lead: number) {
  return id.safeParse(center).success && id.safeParse(lead).success ? leadDetails(center, lead) : invalid;
}
export async function readLeadResults(center: number, filters: LeadFilters) {
  const parsed = filtersSchema.safeParse(filters);
  return id.safeParse(center).success && parsed.success ? leadResults(center, parsed.data) : invalid;
}
export async function readMetaSettings(center: number) {
  return id.safeParse(center).success ? metaSettings(center) : invalid;
}

export async function applyLeadAction(center: number, action: LeadAction): Promise<Outcome<unknown>> {
  if (!id.safeParse(center).success) return invalid;
  const parsed = actionSchema.safeParse(action);
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[1] ?? issue.path[0] ?? "form";
      (errors[String(key)] ??= []).push(issue.message);
    }
    return { ...invalid, errors };
  }
  const data = parsed.data;
  const base = leadPath(center);
  const meta = metaPath(center);
  switch (data.kind) {
    case "save": return managementRequest(data.id ? base + "/" + data.id : base, data.id ? "PUT" : "POST", data.input);
    case "pipeline": return managementRequest(base + "/pipelines" + (data.id ? "/" + data.id : ""), data.id ? "PUT" : "POST", data.input);
    case "move": return managementRequest(base + "/" + data.id + "/stage", "PATCH", { stage: data.stage });
    case "assign": return managementRequest(base + "/assign", "POST", data.input);
    case "accept":
    case "archive":
    case "restore": return managementRequest(base + "/" + data.id + "/" + data.kind, "POST");
    case "connect": return managementRequest(meta, "POST", data.input, AbortSignal.timeout(50_000));
    case "disconnect": return managementRequest(meta + "/" + data.id, "DELETE");
    case "retry": return managementRequest(meta + "/" + data.id + "/retry", "POST");
  }
}
