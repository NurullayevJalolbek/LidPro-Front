import type { RoleType } from "@/constants/enums";

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  role: RoleType | null;
  client_id: number | null;
}

export interface ApiData<T> {
  data: T;
}

export type LoginResponse = ApiData<{
  token: string;
  token_type: "Bearer";
  expires_at: string;
  user: User;
}>;

export type ProfileResponse = ApiData<User>;

export type LoginErrors = Partial<Record<"username" | "password", string[]>>;

export type AuthActionResult =
  | { ok: true }
  | { ok: false; message?: string; errors?: LoginErrors };
