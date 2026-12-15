import { CalendarDays, Contact, IdCard, MapPin, Phone, UserRound } from "lucide-react";
import type { Student } from "../types";

type Field = { name: keyof Student; label: string; type?: "date" | "tel" | "number"; required?: boolean };
export const sections: { title: string; icon: typeof UserRound; private?: boolean; fields: Field[] }[] = [
  { title: "Shaxsiy ma’lumotlar", icon: UserRound, fields: [
    { name: "last_name", label: "Familiyasi", required: true }, { name: "first_name", label: "Ismi", required: true },
    { name: "middle_name", label: "Otasining ismi" }, { name: "birth_date", label: "Tug‘ilgan sana", type: "date" },
    { name: "gender", label: "Jinsi" }, { name: "nationality", label: "Millati" },
  ] },
  { title: "O‘qish va aloqa", icon: Phone, fields: [
    { name: "branch_id", label: "Filial", required: true }, { name: "status", label: "Holati", required: true },
    { name: "admission_year", label: "Qabul yili", type: "number" },
    { name: "course_started_on", label: "Kursni boshlagan sana", type: "date" }, { name: "phone", label: "Shaxsiy telefon", type: "tel" },
    { name: "second_phone", label: "Ikkinchi telefon", type: "tel" },
  ] },
  { title: "Yashash manzili", icon: MapPin, fields: [
    { name: "region_id", label: "Viloyat" }, { name: "locality_id", label: "Shahar yoki tuman" }, { name: "address", label: "To‘liq manzil" },
  ] },
  { title: "Ota-ona yoki vasiy", icon: Contact, fields: [
    { name: "guardian_name", label: "F.I.Sh." }, { name: "guardian_relationship", label: "Qarindoshlik darajasi" },
    { name: "guardian_phone", label: "Telefon raqami", type: "tel" },
  ] },
  { title: "Tug‘ilganlik guvohnomasi", icon: CalendarDays, private: true, fields: [
    { name: "certificate_series", label: "Guvohnoma seriyasi" }, { name: "certificate_number", label: "Guvohnoma raqami" },
  ] },
  { title: "O‘quvchi pasporti", icon: IdCard, private: true, fields: [
    { name: "passport_number", label: "Pasport seriyasi va raqami" }, { name: "pinfl", label: "JSHSHIR" },
    { name: "passport_issued_at", label: "Berilgan sana", type: "date" },
  ] },
  { title: "Ota-ona yoki vasiy hujjatlari", icon: IdCard, private: true, fields: [
    { name: "guardian_passport_number", label: "Pasport seriyasi va raqami" }, { name: "guardian_pinfl", label: "JSHSHIR" },
    { name: "guardian_passport_issued_at", label: "Berilgan sana", type: "date" },
    { name: "guardian_passport_issuer", label: "Pasport berilgan joy" },
  ] },
];

export function fullName(student: Student) {
  return [student.last_name, student.first_name, student.middle_name].filter(Boolean).join(" ");
}
