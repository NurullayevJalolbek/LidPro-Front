import type { Company } from "../types";

type CompanyField = {
  key: Exclude<keyof Company, "id" | "logo" | "is_active" | "region_id" | "locality_id" | "region" | "district" | "latitude" | "longitude">;
  label: string;
  type?: "tel" | "date";
  length?: number;
};

export const bankFields: readonly CompanyField[] = [
  { key: "tax_id", label: "STIR", length: 9 },
  { key: "bank_name", label: "Bank nomi" },
  { key: "bank_code", label: "MFO", length: 5 },
  { key: "activity_code", label: "OKED", length: 5 },
  { key: "account_number", label: "Hisob raqami", length: 20 },
];

export const identityFields: readonly CompanyField[] = [
  { key: "name", label: "Tashkilot nomi" },
  { key: "director_name", label: "Direktor F.I.Sh." },
];

export const contactFields: readonly CompanyField[] = [
  { key: "phone", label: "Telefon raqami", type: "tel" },
  { key: "second_phone", label: "Ikkinchi telefon raqami", type: "tel" },
];

export const directorFields: readonly CompanyField[] = [
  { key: "passport_series", label: "Pasport seriyasi" },
  { key: "passport_number", label: "Pasport raqami" },
  { key: "passport_issued_at", label: "Pasport berilgan sana", type: "date" },
  { key: "passport_issuer", label: "Pasport bergan tashkilot" },
  { key: "director_address", label: "Direktor yashash manzili" },
  { key: "director_birth_date", label: "Direktor tug‘ilgan sana", type: "date" },
];
