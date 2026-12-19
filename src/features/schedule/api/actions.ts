"use server";

import { managementRequest } from "@/features/management/api/client";
import { command, date, id, type Command } from "../schemas";
import type { Outcome } from "@/features/management/types";
import type { Week } from "../types";

const invalid = { ok: false as const, status: 422, message: "Maydonlarni tekshiring." };
const path = (center: number) => "/centers/" + center + "/schedule";

export async function readWeek(center: number, branch?: number, day?: string) {
  if (
    !id.safeParse(center).success ||
    !id.optional().safeParse(branch).success ||
    !date.optional().safeParse(day).success
  )
    return invalid;
  const query = new URLSearchParams();
  if (branch) query.set("branch_id", String(branch));
  if (day) query.set("day", day);
  return managementRequest<Week>(path(center) + "?" + query);
}

export async function changeSchedule(center: number, input: Command): Promise<Outcome<unknown>> {
  const parsed = command.safeParse(input);
  if (!id.safeParse(center).success || !parsed.success) return invalid;
  const data = parsed.data;
  if (data.kind === "cancel")
    return managementRequest(path(center) + "/lessons/" + data.id, "DELETE", { version: data.version });
  return managementRequest(path(center) + (data.kind === "lesson" ? "/lessons" : "/resources"), "POST", data);
}
