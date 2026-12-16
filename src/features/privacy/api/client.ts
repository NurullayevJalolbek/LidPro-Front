import "server-only";
import { managementRequest } from "@/features/management/api/client";
import type { Policy } from "../types";

export function policyPath(center: number | null) {
  return (center === null ? "" : "/centers/" + center) + "/privacy-policy";
}

export function getPolicy(center: number | null) {
  return managementRequest<Policy>(policyPath(center));
}
