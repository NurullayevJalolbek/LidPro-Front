"use server";
import { getStudentDetail, getStudentList, getStudentOptions, getStudentStatistics, studentRequest } from "./client";
import { filtersSchema, mutationSchema, positiveId, type Filters, type StudentMutation } from "../schemas";
import type { Failure } from "@/features/management/types";

const invalid: Failure = { ok: false, status: 422, message: "Maydonlarni tekshiring." };
export async function readStudents(center: number, filters: Filters) {
  const parsed = filtersSchema.safeParse(filters);
  return positiveId.safeParse(center).success && parsed.success ? getStudentList(center, parsed.data) : invalid;
}
export async function readStudentOptions(center: number) {
  return positiveId.safeParse(center).success ? getStudentOptions(center) : invalid;
}
export async function readStudent(center: number, id: number) {
  return positiveId.safeParse(center).success && positiveId.safeParse(id).success ? getStudentDetail(center, id) : invalid;
}
export async function readStudentStatistics(center: number, filters: Filters) {
  const parsed = filtersSchema.safeParse(filters);
  return positiveId.safeParse(center).success && parsed.success ? getStudentStatistics(center, parsed.data) : invalid;
}
export async function mutateStudent(center: number, mutation: StudentMutation) {
  if (!positiveId.safeParse(center).success) return invalid;
  const parsed = mutationSchema.safeParse(mutation);
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const name = String(issue.path.at(-1) ?? "form");
      (errors[name] ??= []).push(issue.message);
    }
    return { ...invalid, errors };
  }
  const data = parsed.data;
  switch (data.kind) {
    case "create": return studentRequest(center, "", "POST", data.input);
    case "update": return studentRequest(center, "/" + data.id, "PUT", data.input);
    case "archive":
    case "restore": return studentRequest(center, "/" + data.id + "/" + data.kind, "POST");
    case "assign": return studentRequest(center, "/" + data.id + "/assignment", "PUT", { group_id: data.group_id });
    case "group": return studentRequest(center, "/groups", "POST", { name: data.name, branch_id: data.branch_id });
  }
}
