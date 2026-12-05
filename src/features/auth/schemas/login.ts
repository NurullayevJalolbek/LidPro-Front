import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Loginni kiriting.")
    .max(64, "Login 64 belgidan oshmasligi kerak.")
    .regex(/^[a-z0-9_-]+$/, "Loginda faqat lotin harflari, raqam, chiziqcha yoki pastki chiziq ishlatiladi."),
  password: z.string().min(1, "Parolingizni kiriting."),
});

export type LoginInput = z.input<typeof loginSchema>;
