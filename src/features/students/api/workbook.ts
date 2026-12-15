import type { Failure, Outcome } from "@/features/management/types";
import type { Filters } from "../schemas";
import { queryString } from "./query";

export async function workbookRequest(center: number, operation: "import" | "export" | "template",
  filters: Filters, file?: File): Promise<Outcome<Blob | { created: number }>> {
  try {
    const body = file ? new FormData() : undefined;
    if (file) body?.set("file", file);
    const response = await fetch("/api/students/" + center + "/" + operation + queryString(filters), {
      method: file ? "POST" : "GET", body,
    });
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      return { ok: false, status: response.status, message: result?.message ?? "Excel amali bajarilmadi.", errors: result?.errors } satisfies Failure;
    }
    return { ok: true, data: file ? (await response.json()).data : await response.blob() };
  } catch {
    return { ok: false, status: 503, message: "CRM serveri bilan aloqa o‘rnatilmadi." };
  }
}
