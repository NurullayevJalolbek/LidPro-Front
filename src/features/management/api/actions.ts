"use server";

import { getSection, managementRequest } from "./client";
import { centerIdSchema, mutationSchema, sectionSchema, type ManagementMutation } from "../schemas/management";
import type { Outcome, Section, SectionData } from "../types";

export async function readManagement<T extends Section>(center: number, section: T): Promise<Outcome<SectionData[T]>> {
  if (!centerIdSchema.safeParse(center).success || !sectionSchema.safeParse(section).success) {
    return { ok: false, status: 404, message: "So‘ralgan bo‘lim topilmadi." };
  }
  return getSection(center, section);
}

export async function saveManagement(center: number, payload: ManagementMutation): Promise<Outcome<unknown>> {
  if (!centerIdSchema.safeParse(center).success) {
    return { ok: false, status: 404, message: "O‘quv markazi topilmadi." };
  }
  const parsed = mutationSchema.safeParse(payload);
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path.slice(1).join(".");
      if (field) (errors[field] ??= []).push(issue.message);
    }
    return { ok: false, status: 422, message: "Maydonlarni tekshirib, qayta urinib ko‘ring.", errors };
  }

  const mutation = parsed.data;
  const path = `/centers/${center}`;
  switch (mutation.operation) {
    case "updateCenter": return managementRequest(path, "PUT", mutation.input);
    case "createBranch": return managementRequest(path + "/branches", "POST", mutation.input);
    case "updateBranch": return managementRequest(`${path}/branches/${mutation.id}`, "PUT", mutation.input);
    case "createMember": return managementRequest(path + "/users", "POST", mutation.input);
    case "attachMember": return managementRequest(path + "/users/attach", "POST", mutation.input);
    case "updateMember": return managementRequest(`${path}/users/${mutation.id}`, "PUT", mutation.input);
    case "createRole": return managementRequest(path + "/roles", "POST", mutation.input);
    case "updateRole": return managementRequest(`${path}/roles/${mutation.id}`, "PUT", mutation.input);
  }
}
