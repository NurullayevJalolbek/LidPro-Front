import { z } from "zod";
import { privacyDocuments, privacyLanguages } from "@/constants/enums";

const text = (limit: number) => z.string().trim().min(1, "Matn kiriting").max(limit);
export const scope = z.number().int().positive().nullable();
export const documentSchema = z.enum(privacyDocuments);
export const languageSchema = z.enum(privacyLanguages);
export const policySchema = z.object({
  organization: text(200),
  slug: z.string().max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Masalan, devora-academy").nullable(),
  email: z.email("Email manzilini tekshiring").max(254).nullable(),
  phone: z.string().regex(/^\+?[0-9][0-9 ()-]{5,23}$/, "Telefon raqamini tekshiring").nullable(),
  texts: z.record(languageSchema, z.object({
    policy: text(50000), deletion: text(10000), retention: text(1000),
  })),
}).refine(value => value.phone || value.email, { path: ["email"], message: "Email yoki telefon kiriting" });
