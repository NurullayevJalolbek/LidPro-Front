"use server";

import { managementRequest } from "@/features/management/api/client";
import { documentSchema, languageSchema, policySchema, scope } from "../schemas/privacy";
import type { Policy, Submission } from "../types";
import { policyPath } from "./client";

export async function submitPolicy({ center, policy, lang, preview }: Submission) {
  const path = policyPath(scope.parse(center));
  const result = policySchema.safeParse(policy);
  if (!result.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of result.error.issues) errors[issue.path.join(".")] = [issue.message];
    return { ok: false as const, status: 422, message: "Maydonlarni tekshiring.", errors };
  }
  if (preview) {
    const url = path + "/preview/" + documentSchema.parse(preview) + "?lang=" + languageSchema.parse(lang);
    return managementRequest<string>(url, "POST", result.data);
  }
  return managementRequest<Policy>(path, "PUT", result.data);
}
