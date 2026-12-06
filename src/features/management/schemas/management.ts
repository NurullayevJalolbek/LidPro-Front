import { z } from "zod";
import { CenterPermission } from "@/constants/enums";

export const centerIdSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
export const sectionSchema = z.enum(["center", "branches", "access"]);

const name = z.string().trim().min(1, "Nomni kiriting.").max(255, "Nom 255 belgidan oshmasligi kerak.");
const phone = z.string().trim().max(32, "Telefon 32 belgidan oshmasligi kerak.").nullable();
const login = z.string().trim().toLowerCase().min(1, "Loginni kiriting.").max(64)
  .regex(/^[a-z0-9_-]+$/, "Login uchun lotin harflari, raqam va chiziq ishlating.");
const permissions = z.array(z.enum(CenterPermission)).max(10);
const grants = z.object({
  role_ids: z.array(centerIdSchema).max(50),
  branch_ids: z.array(centerIdSchema).max(200),
  permissions,
});
const center = z.object({ name, phone, is_active: z.boolean().optional() });
const branch = center.extend({ address: z.string().trim().min(1, "Manzilni kiriting.").max(255) });
const password = z.string().min(12, "Parol kamida 12 belgi bo‘lishi kerak.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Parol 72 baytdan oshmasligi kerak.");
const profile = grants.extend({
  name: name.optional(),
  phone: phone.optional(),
  position: z.string().trim().min(1, "Lavozimni kiriting.").max(255).optional(),
  hired_at: z.iso.date("Ishga kirgan sanani tekshiring.").optional(),
  note: z.string().trim().max(2000, "Izoh 2000 belgidan oshmasligi kerak.").nullable().optional(),
  avatar: z.string().max(90000, "Rasm hajmi juda katta.")
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "PNG, JPEG yoki WebP rasm tanlang.").nullable().optional(),
  is_active: z.boolean().optional(),
  company_ids: z.array(centerIdSchema).max(50).optional(),
});
const role = z.object({ name: z.string().trim().min(1, "Rol nomini kiriting.").max(80), permissions });

export const mutationSchema = z.discriminatedUnion("operation", [
  z.object({ operation: z.literal("updateCenter"), input: center }),
  z.object({ operation: z.literal("createBranch"), input: branch }),
  z.object({ operation: z.literal("updateBranch"), id: centerIdSchema, input: branch }),
  z.object({ operation: z.literal("createMember"), input: profile.extend({ name, login, password }) }),
  z.object({ operation: z.literal("attachMember"), input: profile.extend({ login }) }),
  z.object({ operation: z.literal("updateMember"), id: centerIdSchema, input: profile.extend({ login: login.optional(), password: password.optional() }) }),
  z.object({ operation: z.literal("createRole"), input: role }),
  z.object({ operation: z.literal("updateRole"), id: centerIdSchema, input: role }),
]);

export type ManagementMutation = z.input<typeof mutationSchema>;
