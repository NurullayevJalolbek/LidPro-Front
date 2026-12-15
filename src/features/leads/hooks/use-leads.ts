"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Outcome } from "@/features/management/types";
import { applyLeadAction, readLeadDetails, readLeadOptions, readLeadResults, readMetaSettings } from "../api/actions";
import type { LeadAction, LeadFilters } from "../schemas";
import type { LeadResult, MetaSettings, Options } from "../types";

export function useLeadOptions(center: number, initial: Options) {
  return useQuery({ queryKey: ["leads", center, "options"], queryFn: () => readLeadOptions(center),
    initialData: { ok: true as const, data: initial }, staleTime: 30_000, retry: false });
}
export function useLeadResults(center: number, filters: LeadFilters, initial?: Outcome<LeadResult>) {
  return useQuery({ queryKey: ["leads", center, "results", filters], queryFn: () => readLeadResults(center, filters),
    initialData: initial, staleTime: 10_000, refetchInterval: 30_000, retry: false });
}
export function useLeadDetails(center: number, lead: number) {
  return useQuery({ queryKey: ["leads", center, "detail", lead], queryFn: () => readLeadDetails(center, lead), retry: false });
}
export function useMetaSettings(center: number, initial: MetaSettings) {
  return useQuery({ queryKey: ["leads", center, "meta"], queryFn: () => readMetaSettings(center),
    initialData: { ok: true as const, data: initial }, staleTime: 10_000, refetchInterval: 20_000, retry: false });
}
export function useLeadMutation(center: number) {
  const cache = useQueryClient();
  return useMutation({ networkMode: "always", mutationFn: (action: LeadAction) => applyLeadAction(center, action),
    onSuccess: async (outcome) => { if (outcome.ok) await cache.invalidateQueries({ queryKey: ["leads", center] }); } });
}
