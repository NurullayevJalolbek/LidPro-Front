"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Outcome } from "@/features/management/types";
import { applyLeadAction, readLeadDetails, readLeadOptions, readLeadResults, readMetaSettings } from "../api/actions";
import type { LeadAction, LeadFilters } from "../schemas";
import type { Column, LeadResult, MetaSettings, Options } from "../types";

export function useLeadOptions(center: number, initial: Options) {
  return useQuery({ queryKey: ["leads", center, "options"], queryFn: () => readLeadOptions(center),
    initialData: { ok: true as const, data: initial }, staleTime: 30_000, refetchInterval: 30_000, retry: false });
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
export function previewMove(columns: Column[], id: number, stage: string) {
  const source = columns.find(c => c.leads.some(l => l.id === id));
  const lead = source?.leads.find(l => l.id === id);
  if (!lead || source?.stage === stage || !columns.some(c => c.stage === stage)) return columns;
  return columns.map(c => {
    if (c === source) return { ...c, total: c.total - 1, leads: c.leads.filter(l => l.id !== id) };
    if (c.stage === stage) return { ...c, total: c.total + 1, leads: [{ ...lead, stage }, ...c.leads] };
    return c;
  });
}

export function useLeadMutation(center: number, filters?: LeadFilters) {
  const cache = useQueryClient();
  const root = ["leads", center];
  const results = [...root, "results"];
  const boardKey = [...results, filters];
  const optionsKey = [...root, "options"];
  return useMutation({
    networkMode: "always",
    mutationFn: (action: LeadAction) => applyLeadAction(center, action),
    onMutate: async action => {
      if (action.kind === "pipeline") await cache.cancelQueries({ queryKey: optionsKey });
      if (action.kind !== "move" || filters?.view !== "board") return;
      await cache.cancelQueries({ queryKey: boardKey, exact: true });
      const current = cache.getQueryData<Outcome<LeadResult>>(boardKey);
      if (current?.ok && current.data.kind === "board") {
        const from = current.data.columns.find(c => c.leads.some(l => l.id === action.id))?.stage;
        return { from, filters };
      }
    },
    onSuccess: async (outcome, action, context) => {
      if (!outcome.ok) return;
      if (action.kind === "move" && context?.from && context.from !== action.stage) {
        const { from, filters } = context;
        await cache.invalidateQueries({ queryKey: results, refetchType: "none" });
        void cache.invalidateQueries({ queryKey: [...root, "detail", action.id] });
        const response = await readLeadResults(center, { ...filters, only_stages: [from, action.stage] }).catch(() => null);
        if (response?.ok && response.data.kind === "board" && response.data.columns.length === 2) {
          const changed = response.data.columns;
          cache.setQueryData<Outcome<LeadResult>>([...results, filters], old => {
            if (!old?.ok || old.data.kind !== "board") return old;
            const columns = old.data.columns.map(c => changed.find(item => item.stage === c.stage) ?? c);
            return { ok: true, data: { kind: "board", columns } };
          });
          return;
        }
        await cache.invalidateQueries({ queryKey: results });
        return;
      }
      if (action.kind === "pipeline" && action.id && action.input.layout) {
        const current = cache.getQueryData<Outcome<Options>>(optionsKey);
        const pipeline = current?.ok && current.data.pipelines.find(p => p.id === action.id);
        if (current?.ok && pipeline) {
          const previous = pipeline.layout?.order ?? current.data.stages.map(s => s.id);
          const pipelines = current.data.pipelines.map(p => p === pipeline ? { ...p, ...action.input } : p);
          cache.setQueryData(optionsKey, { ok: true, data: { ...current.data, pipelines } });
          if (previous.length !== action.input.layout.order.length) await cache.invalidateQueries({ queryKey: results });
          return;
        }
      }
      await cache.invalidateQueries({ queryKey: root });
    },
  });
}
