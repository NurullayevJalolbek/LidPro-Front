import type { z } from "zod";
import type { policySchema, documentSchema, languageSchema } from "../schemas/privacy";

export type Policy = z.infer<typeof policySchema>;
export type DocumentName = z.infer<typeof documentSchema>;
export type Language = z.infer<typeof languageSchema>;
export type Submission = { center: number | null; policy: Policy; lang: Language; preview?: DocumentName };
