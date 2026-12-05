import "server-only";

import { cookies } from "next/headers";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { LoginInput } from "@/features/auth/schemas/login";
import type { LoginResponse, ProfileResponse } from "@/features/auth/types";

const cookieName = "lidpro_session";

export async function createSession(input: LoginInput): Promise<void> {
  const { data } = await apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  const cookieStore = await cookies();
  cookieStore.set(cookieName, data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(data.expires_at),
  });
}

export async function getSessionToken() {
  return (await cookies()).get(cookieName)?.value;
}

export async function getCurrentUser() {
  const token = await getSessionToken();
  if (!token) return null;

  try {
    const response = await apiRequest<ProfileResponse>("/auth/me", { token });
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function endSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (token) {
    try {
      await apiRequest<void>("/auth/logout", { method: "POST", token });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) throw error;
    }
    cookieStore.delete(cookieName);
  }
}
