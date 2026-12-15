import type { CenterPermission, PositionType } from "@/constants/enums";

export type Section = "center" | "branches" | "access" | "companies" | "positions" | "settingsCounts";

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

export interface Coordinates {
  latitude: number | null;
  longitude: number | null;
}

export interface BranchCompanyOption {
  id: number;
  name: string;
  is_active: boolean;
}

export interface Branch extends Coordinates {
  id: number;
  center_id: number;
  company_id: number | null;
  company_name: string | null;
  name: string;
  address: string;
  phone: string | null;
  is_active: boolean;
}

export interface RegionOption {
  id: number;
  name: string;
  region_id: number | null;
}

export interface Company extends Coordinates {
  id: number;
  logo: string | null;
  name: string;
  director_name: string | null;
  phone: string | null;
  second_phone: string | null;
  region_id: number | null;
  locality_id: number | null;
  region: string | null;
  district: string | null;
  address: string | null;
  tax_id: string | null;
  bank_name: string | null;
  bank_code: string | null;
  activity_code: string | null;
  is_active: boolean;
  account_number_last4?: string | null;
  account_number?: string | null;
  passport_series?: string | null;
  passport_number?: string | null;
  passport_issued_at?: string | null;
  passport_issuer?: string | null;
  director_address?: string | null;
  director_birth_date?: string | null;
}

export interface Member {
  id: number;
  name: string;
  login: string;
  phone: string | null;
  is_active: boolean;
  position: string | null;
  position_id: number | null;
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

export interface Position {
  id: number;
  name: string;
  type: PositionType;
  staff_count: number;
  created_at: string;
}

export interface AccessDirectory {
  owner: Member;
  members: Member[];
  roles: CenterRole[];
  positions: Pick<Position, "id" | "name">[];
  companies: { id: number; name: string; is_active: boolean }[];
  branches: Branch[];
  permissions: CenterPermission[];
}

export interface SettingsCounts {
  members: number | null;
  branches: number | null;
}

export interface SectionData {
  settingsCounts: SettingsCounts;
  center: Center;
  branches: Branch[];
  access: AccessDirectory;
  companies: Company[];
  positions: Position[];
}

export type Failure = { ok: false; status: number; message: string; errors?: Record<string, string[]> };
export type Outcome<T> = { ok: true; data: T } | Failure;
