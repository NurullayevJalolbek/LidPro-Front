import type { CenterPermission } from "@/constants/enums";

export type Section = "center" | "branches" | "access";

export interface CenterSummary {
  id: number;
  name: string;
  permissions: CenterPermission[];
}

export interface Center {
  id: number;
  owner_user_id: number;
  name: string;
  phone: string | null;
  is_active: boolean;
}

export interface Branch {
  id: number;
  center_id: number;
  name: string;
  address: string;
  phone: string | null;
  is_active: boolean;
}

export interface Member {
  id: number;
  name: string;
  login: string;
  phone: string | null;
  is_active: boolean;
  position: string | null;
  hired_at: string | null;
  note: string | null;
  avatar: string | null;
  company_ids: number[];
  can_manage_credentials: boolean;
  role_ids: number[];
  branch_ids: number[];
  permissions: CenterPermission[];
}

export interface CenterRole {
  id: number;
  name: string;
  permissions: CenterPermission[];
}

export interface AccessDirectory {
  owner: Member;
  members: Member[];
  roles: CenterRole[];
  companies: { id: number; name: string; is_active: boolean }[];
  branches: Branch[];
  permissions: CenterPermission[];
}

export interface SectionData {
  center: Center;
  branches: Branch[];
  access: AccessDirectory;
}

export type Failure = { ok: false; status: number; message: string; errors?: Record<string, string[]> };
export type Outcome<T> = { ok: true; data: T } | Failure;
