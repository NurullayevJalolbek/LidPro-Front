import "server-only";

import { getSessionToken } from "@/features/auth/api/session";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { BranchCompanyOption, CenterSummary, Company, RegionOption, Failure, Outcome, Section, SectionData } from "../types";

type Data<T> = { data: T };

const sectionPaths = { center: "", branches: "/branches", access: "/access", companies: "/companies", positions: "/positions", settingsCounts: "/settings-counts" } as const;
const errorMessages: Record<number, string> = {
  401: "Sessiya tugagan. Qayta tizimga kiring.",
  403: "Bu amal yoki bo‘lim uchun ruxsatingiz yo‘q.",
  404: "So‘ralgan yozuv topilmadi.",
  422: "Maydonlarni tekshirib, qayta urinib ko‘ring.",
};

export async function managementRequest<T>(path: string, method = "GET", input?: unknown, signal?: AbortSignal): Promise<Outcome<T>> {
  try {
    const token = await getSessionToken();
    if (!token) return { ok: false, status: 401, message: errorMessages[401] };

    const result = await apiRequest<Data<T>>(path, {
      token, method, signal, body: input === undefined ? undefined : JSON.stringify(input),
    });
    return { ok: true, data: result.data };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        ok: false, status: error.status,
        message: errorMessages[error.status] ?? "So‘rovni bajarib bo‘lmadi.",
        errors: error.errors,
      } satisfies Failure;
    }
    return { ok: false, status: 503, message: "CRM serveri bilan aloqa o‘rnatilmadi." };
  }
}

export function getCenters() {
  return managementRequest<CenterSummary[]>("/centers");
}

export function getSection<T extends Section>(center: number, section: T) {
  return managementRequest<SectionData[T]>(`/centers/${center}${sectionPaths[section]}`);
}

export function getCompany(center: number, id: number) {
  return managementRequest<Company>(`/centers/${center}/companies/${id}`);
}

export function getCompanyLocations(center: number) {
  return managementRequest<RegionOption[]>(`/centers/${center}/companies/locations`);
}

export function getBranchCompanyOptions(center: number) {
  return managementRequest<BranchCompanyOption[]>("/centers/" + center + "/branches/company-options");
}
