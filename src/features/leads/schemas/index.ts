import { z } from "zod";
import { LeadSource, LeadStage } from "../enums";

export const id = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);
const stageId = z.union([z.enum(LeadStage), z.string().regex(/^s_[a-f0-9]{16}$/)]);
const metaId = z.string().trim().regex(/^[0-9]{1,40}$/, "Faqat raqamdan iborat Meta ID kiriting.");
const text = (max: number) => z.string().trim().max(max, `${max} belgidan oshmasligi kerak.`).nullable();
export const filtersSchema = z.object({
  pipeline_id: id, view: z.enum(["board", "list"]), search: z.string().trim().max(180).optional(),
  stage: stageId.optional(), source: z.enum(LeadSource).optional(), branch_id: id.optional(),
  assignee_id: id.optional(), archived: z.literal(1).optional(), page: z.number().int().min(1).max(10_000).optional(),
  only_stages: z.array(stageId).min(1).max(2).optional(),
  column_pages: z.partialRecord(stageId, id).optional(),
  per_page: z.number().int().min(1).max(100).optional(),
});
export type LeadFilters = z.infer<typeof filtersSchema>;

const leadInput = z.object({
  pipeline_id: id, branch_id: id, assignee_id: id.nullable(), stage: stageId,
  name: text(180), phone: text(45), email: z.email("Email manzilini tekshiring.").max(255).nullable(), note: text(4000),
}).refine((record) => record.name || record.phone || record.email, { path: ["name"], message: "Ism, telefon yoki emaildan kamida bittasini kiriting." });

const pipelineInput = z.object({
  name: z.string().trim().min(1, "Doskaga nom bering.").max(80),
  inbox_user_ids: z.array(id).max(500).optional(),
  layout: z.object({
    order: z.array(stageId).min(5).max(50), accept: stageId,
    colors: z.partialRecord(stageId, z.string().regex(/^#[a-fA-F0-9]{6}$/)).optional(),
  }).optional(),
  stage_labels: z.partialRecord(stageId, text(60)),
});
const metaInput = z.object({
  page_id: metaId, form_id: metaId.nullable(), branch_id: id, pipeline_id: id,
  page_token: z.string().trim().min(10, "Page access token kiriting.").max(4096).regex(/^[a-zA-Z0-9._|-]+$/, "Page access token formatini tekshiring."),
});
export const actionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("save"), id: id.optional(), input: leadInput }),
  z.object({ kind: z.literal("pipeline"), id: id.optional(), input: pipelineInput }),
  z.object({ kind: z.literal("move"), id, stage: stageId }),
  z.object({ kind: z.literal("assign"), input: z.object({ pipeline_id: id, ids: z.array(id).min(1).max(100), assignee_id: id }) }),
  z.object({ kind: z.literal("accept"), id }),
  z.object({ kind: z.literal("archive"), id }),
  z.object({ kind: z.literal("restore"), id }),
  z.object({ kind: z.literal("connect"), input: metaInput }),
  z.object({ kind: z.literal("disconnect"), id }),
  z.object({ kind: z.literal("retry"), id }),
]);
export type LeadAction = z.infer<typeof actionSchema>;
