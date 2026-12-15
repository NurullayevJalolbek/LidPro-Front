import { z } from "zod";
import { Gender, Relationship, StudentStatus } from "../enums";

export const positiveId = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const name = z.string().trim().min(1, "Qiymatni kiriting.").max(120);
const text = (max: number) => z.string().trim().max(max).nullable().optional();
const date = z.iso.date("Sanani tekshiring.").nullable().optional();
const pinfl = z.string().regex(/^\d{14}$/, "JSHSHIR 14 raqamdan iborat.").nullable().optional();

export const studentInput = z.object({
  branch_id: positiveId, first_name: name, last_name: name, middle_name: text(120), birth_date: date,
  course_started_on: date, gender: z.enum(Gender).nullable().optional(), nationality: text(80), phone: text(32), second_phone: text(32),
  status: z.enum(StudentStatus), admission_year: z.number().int().min(1900).max(new Date().getFullYear() + 1).nullable().optional(),
  region_id: positiveId.nullable(), locality_id: positiveId.nullable(), address: text(255),
  guardian_name: text(255), guardian_relationship: z.enum(Relationship).nullable().optional(), guardian_phone: text(32), note: text(2000),
  certificate_series: text(16), certificate_number: text(24), passport_number: text(24), pinfl, passport_issued_at: date,
  guardian_passport_number: text(24), guardian_pinfl: pinfl, guardian_passport_issued_at: date, guardian_passport_issuer: text(255),
});

export const filtersSchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).optional(),
  per_page: z.coerce.number().int().min(1).max(100).optional(),
  archived: z.literal("1").optional(), search: z.string().max(120).optional(), nationality: z.string().max(80).optional(),
  branch_id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional(),
  group_id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional(),
  region_id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional(),
  locality_id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional(),
  status: z.enum(StudentStatus).optional(), gender: z.enum(Gender).optional(),
});

export const mutationSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("create"), input: studentInput }),
  z.object({ kind: z.literal("update"), id: positiveId, input: studentInput }),
  z.object({ kind: z.literal("archive"), id: positiveId }),
  z.object({ kind: z.literal("restore"), id: positiveId }),
  z.object({ kind: z.literal("assign"), id: positiveId, group_id: positiveId.nullable() }),
  z.object({ kind: z.literal("group"), branch_id: positiveId, name }),
]);
export type Filters = z.output<typeof filtersSchema>;
export type StudentMutation = z.input<typeof mutationSchema>;
