import type { Gender, Relationship, StudentStatus } from "../enums";

export interface Student {
  id: number;
  branch_id: number;
  branch_name: string | null;
  student_group_id: number | null;
  group_name: string | null;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  phone: string | null;
  birth_date: string | null;
  gender: Gender | null;
  nationality: string | null;
  status: StudentStatus;
  admission_year: number | null;
  course_started_on: string | null;
  archived_at: string | null;
  created_at: string;
  region_id: number | null;
  locality_id: number | null;
  region_name: string | null;
  locality_name: string | null;
  guardian_name: string | null;
  second_phone?: string | null;
  guardian_phone?: string | null;
  guardian_relationship?: Relationship | null;
  address?: string | null;
  note?: string | null;
  certificate_series?: string | null;
  certificate_number?: string | null;
  passport_number?: string | null;
  pinfl?: string | null;
  passport_issued_at?: string | null;
  guardian_passport_number?: string | null;
  guardian_pinfl?: string | null;
  guardian_passport_issued_at?: string | null;
  guardian_passport_issuer?: string | null;
}

export interface Options {
  branches: { id: number; name: string }[];
  groups: { id: number; name: string; branch_id: number }[];
  regions: { id: number; name: string; region_id: number | null }[];
}

export interface StudentPageData {
  data: Student[];
  meta: { current_page: number; last_page: number; per_page: number; total: number; from: number | null; to: number | null };
}

export interface Statistics {
  statuses: Partial<Record<StudentStatus, number>>;
  archived: number;
  unassigned: number;
  branches: Record<string, number>;
}

export type StudentView = "base" | "archive" | "assignment" | "statistics";
