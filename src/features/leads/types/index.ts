import type { LeadSource, LeadStage } from "../enums";

type Item = { id: number; name: string };
export type Pipeline = Item & { stage_labels: Partial<Record<LeadStage, string | null>> | null };
export type StageOption = { id: LeadStage; label: string };
export type Branch = Item & { is_active: boolean; assignees: Item[] };
export type Options = { pipelines: Pipeline[]; stages: StageOption[]; branches: Branch[] };
export type Lead = {
  id: number; pipeline_id: number; branch_id: number; assignee_id: number | null;
  name: string | null; phone: string | null; email: string | null; stage: LeadStage; source: LeadSource;
  branch_name: string | null; assignee_name: string | null; received_at: string; archived_at: string | null;
};
export type LeadDetails = Lead & {
  note: string | null; meta_form_id: string | null; meta_ad_id: string | null; answers: Record<string, string[]> | null;
};

export type Column = { stage: LeadStage; total: number; leads: Lead[] };
export type LeadList = {
  data: Lead[];
  meta: { from: number | null; to: number | null; total: number; current_page: number; last_page: number; per_page: number };
};
export type LeadResult = { kind: "board"; columns: Column[] } | { kind: "list"; list: LeadList };

export type MetaConnection = {
  id: number; page_id: string; page_name: string; form_id: string | null; branch_id: number; pipeline_id: number;
  enabled: boolean; last_received_at: string | null; pending_count: number; failed_count: number; last_error: string | null;
};
export type MetaSettings = Options & { configured: boolean; callback_url: string; connections: MetaConnection[] };
