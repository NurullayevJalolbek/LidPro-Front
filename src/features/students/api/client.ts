import "server-only";
import { getSessionToken } from "@/features/auth/api/session";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { Outcome } from "@/features/management/types";
import type { Options, Statistics, Student, StudentPageData } from "../types";
import type { Filters } from "../schemas";
import { queryString } from "./query";

export function studentPath(center: number) { return "/centers/" + center + "/students"; }

export async function studentRequest<T>(center: number, path: string, method = "GET", input?: unknown): Promise<Outcome<T>> {
  try {
    const token = await getSessionToken();
    if (!token) return { ok: false, status: 401, message: "Qayta tizimga kiring." };
    return { ok: true, data: await apiRequest<T>(studentPath(center) + path, { method, token, body: input === undefined ? undefined : JSON.stringify(input) }) };
  } catch (error) {
    if (error instanceof ApiError) {
      const messages: Record<number, string> = {
        401: "Qayta tizimga kiring.", 403: "Bu amal uchun ruxsatingiz yo‘q.", 404: "Yozuv topilmadi.",
        422: "Maydonlarni tekshiring.",
      };
      return { ok: false, status: error.status, message: messages[error.status] ?? (error.status === 409 ? error.message : "So‘rov bajarilmadi."), errors: error.errors };
    }
    return { ok: false, status: 503, message: "CRM serveri bilan aloqa o‘rnatilmadi." };
  }
}
export const getStudentList = (center: number, filters: Filters) => studentRequest<StudentPageData>(center, queryString(filters));
export const getStudentOptions = (center: number) => studentRequest<{ data: Options }>(center, "/options");
export const getStudentDetail = (center: number, id: number) => studentRequest<{ data: Student }>(center, "/" + id);
export const getStudentStatistics = (center: number, filters: Filters) => studentRequest<{ data: Statistics }>(center, "/statistics" + queryString(filters));
