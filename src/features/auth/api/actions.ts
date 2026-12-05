"use server";

import { z } from "zod";
import { ApiError } from "@/lib/api-client";
import { createSession, endSession } from "./session";
import { loginSchema, type LoginInput } from "../schemas/login";
import type { AuthActionResult } from "../types";

export async function loginAction(input: LoginInput): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    await createSession(parsed.data);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) {
      return { ok: false, message: error.message, errors: error.errors };
    }
    if (error instanceof ApiError && error.status === 429) {
      return { ok: false, message: "Urinishlar soni oshib ketdi. Bir daqiqadan so‘ng qayta urinib ko‘ring." };
    }
    return { ok: false, message: "Kirish amalga oshmadi. Qayta urinib ko‘ring." };
  }
}

export async function logoutAction(): Promise<AuthActionResult> {
  try {
    await endSession();
    return { ok: true };
  } catch {
    return { ok: false, message: "Sessiya yopilmadi. Qayta urinib ko‘ring." };
  }
}
