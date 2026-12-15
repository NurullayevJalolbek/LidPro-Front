import { z } from "zod";
import { CenterPermission, PositionType } from "@/constants/enums";

export const centerIdSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
export const sectionSchema = z.enum(["center", "branches", "access", "companies", "positions", "settingsCounts"]);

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
const coordinates = {
  latitude: z.number().min(-90, "Kenglik −90 dan 90 gacha bo‘lishi kerak.").max(90, "Kenglik −90 dan 90 gacha bo‘lishi kerak.").nullable().optional(),
  longitude: z.number().min(-180, "Uzunlik −180 dan 180 gacha bo‘lishi kerak.").max(180, "Uzunlik −180 dan 180 gacha bo‘lishi kerak.").nullable().optional(),
};
const coordinatePair = ({ latitude, longitude }: { latitude?: number | null; longitude?: number | null }) =>
  (latitude === undefined && longitude === undefined) ||
  (latitude === null && longitude === null) ||
  (typeof latitude === "number" && typeof longitude === "number");
const coordinateError = { path: ["longitude"], message: "Kenglik va uzunlikni birga kiriting." };
const branch = center.extend({
  address: z.string().trim().min(1, "Manzilni kiriting.").max(255),
  company_id: centerIdSchema,
  ...coordinates,
});
const companyText = z.string().trim().max(255).nullable();
const digits = (length: number, field: string) => z.string().regex(new RegExp(`^[0-9]{${length}}$`), `${field} ${length} xonali bo‘lishi kerak.`).nullable();
const documentCode = (length: number) => z.string().trim().max(length).regex(/^[A-Za-z0-9_-]+$/, "Lotin harflari yoki raqam kiriting.").nullable();
const crmImage = z.string().max(90_000, "Rasm hajmi juda katta.")
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "PNG, JPEG yoki WebP rasm tanlang.").nullable().optional();
const company = z.object({
  logo: crmImage,
  name,
  director_name: companyText,
  phone,
  second_phone: phone,
  ...coordinates,
  region_id: centerIdSchema.nullable().optional(),
  locality_id: centerIdSchema.nullable().optional(),
  address: companyText,
  tax_id: digits(9, "STIR"),
  bank_name: companyText,
  bank_code: digits(5, "MFO"),
  activity_code: digits(5, "OKED"),
  account_number: digits(20, "Hisob raqami"),
  passport_series: documentCode(10),
  passport_number: documentCode(20),
  passport_issued_at: z.iso.date().nullable(),
  passport_issuer: companyText,
  director_address: companyText,
  director_birth_date: z.iso.date().nullable(),
  is_active: z.boolean(),
}).refine(coordinatePair, coordinateError);
const password = z.string().min(12, "Parol kamida 12 belgi bo‘lishi kerak.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Parol 72 baytdan oshmasligi kerak.");
const profile = grants.extend({
  name: name.optional(),
  phone: phone.optional(),
  position_id: centerIdSchema.nullable().optional(),
  hired_at: z.iso.date("Ishga kirgan sanani tekshiring.").optional(),
  note: z.string().trim().max(2000, "Izoh 2000 belgidan oshmasligi kerak.").nullable().optional(),
  avatar: crmImage,
  is_active: z.boolean().optional(),
  company_ids: z.array(centerIdSchema).max(50).optional(),
});
const role = z.object({ name: z.string().trim().min(1, "Rol nomini kiriting.").max(80), permissions });

const position = z.object({ name, type: z.enum(PositionType, "Lavozim turini tanlang.") });

export const mutationSchema = z.discriminatedUnion("operation", [
  z.object({ operation: z.literal("updateCenter"), input: center }),
  z.object({ operation: z.literal("createBranch"), input: branch.refine(coordinatePair, coordinateError) }),
  z.object({ operation: z.literal("updateBranch"), id: centerIdSchema, input: branch.partial({ company_id: true }).refine(coordinatePair, coordinateError) }),
  z.object({ operation: z.literal("createCompany"), input: company }),
  z.object({ operation: z.literal("updateCompany"), id: centerIdSchema, input: company }),
  z.object({ operation: z.literal("createMember"), input: profile.extend({ name, login, password }) }),
  z.object({ operation: z.literal("deleteMember"), id: centerIdSchema }),
  z.object({ operation: z.literal("updateMember"), id: centerIdSchema, input: profile.extend({ login: login.optional(), password: password.optional() }) }),
  z.object({ operation: z.literal("createPosition"), input: position }),
  z.object({ operation: z.literal("updatePosition"), id: centerIdSchema, input: position }),
  z.object({ operation: z.literal("deletePosition"), id: centerIdSchema }),
  z.object({ operation: z.literal("createRole"), input: role }),
  z.object({ operation: z.literal("updateRole"), id: centerIdSchema, input: role }),
]);

export type ManagementMutation = z.input<typeof mutationSchema>;
