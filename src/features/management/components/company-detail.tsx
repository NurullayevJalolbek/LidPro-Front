"use client";

import { Building2, CalendarDays, CreditCard, Fingerprint, Hash, IdCard, Landmark, MapPin, Phone, UserRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/lib/utils";
import { readCompany } from "../api/actions";
import { CompanyLogo } from "./company-logo";
import { FailureNotice } from "./form-controls";
import { DetailSection, DetailStatus } from "./record-details";
import { SidePanel } from "./side-panel";

export function CompanyDetail({ center, id, close }: { center: number; id: number; close: () => void }) {
  const query = useQuery({ queryKey: ["company-detail", center, id], queryFn: () => readCompany(center, id), gcTime: 0, retry: false });
  const company = query.data?.ok ? query.data.data : null;

  return (
    <SidePanel title="Kompaniya ma’lumotlari" onClose={close}>
      {query.isPending && <p role="status" className="crm-muted text-sm">Yuklanmoqda…</p>}
      {query.isError && <p role="alert" className="crm-error-text text-sm">Ma’lumotni yuklab bo‘lmadi.</p>}
      {query.data?.ok === false && <FailureNotice failure={query.data} />}
      {company && (
        <div className="crm-detail-stack">
          <div className="crm-detail-profile">
            <CompanyLogo source={company.logo} />
            <p className="min-w-0 flex-1 break-words font-semibold">{company.name}</p>
            <DetailStatus active={company.is_active} />
          </div>
          <DetailSection title="Asosiy ma’lumotlar va aloqa" fields={[
            { icon: UserRound, label: "Direktor F.I.Sh.", value: company.director_name, wide: true },
            { icon: Phone, label: "Telefon raqami", value: company.phone },
            { icon: Phone, label: "Ikkinchi telefon", value: company.second_phone },
          ]} />
          <DetailSection title="Bank rekvizitlari" fields={[
            { icon: Landmark, label: "Bank nomi", value: company.bank_name, wide: true },
            { icon: Fingerprint, label: "STIR", value: company.tax_id },
            { icon: Hash, label: "MFO", value: company.bank_code },
            { icon: Hash, label: "OKED", value: company.activity_code },
            ...(Object.hasOwn(company, "account_number") ? [{ icon: CreditCard, label: "Hisob raqami", value: company.account_number, wide: true }] : []),
          ]} />
          <DetailSection title="Asosiy ofis" fields={[
            { icon: MapPin, label: "Viloyat", value: company.region },
            { icon: MapPin, label: "Shahar yoki tuman", value: company.district },
            { icon: Building2, label: "Manzil", value: company.address, wide: true },
            ...(company.latitude != null && company.longitude != null
              ? [{ icon: MapPin, label: "Koordinatalar", value: company.latitude + ", " + company.longitude, wide: true }] : []),
          ]} />
          {Object.hasOwn(company, "passport_series") && <DetailSection title="Direktor hujjatlari" fields={[
            { icon: IdCard, label: "Pasport seriyasi", value: company.passport_series },
            { icon: IdCard, label: "Pasport raqami", value: company.passport_number },
            { icon: CalendarDays, label: "Berilgan sana", value: company.passport_issued_at && formatDate(company.passport_issued_at) },
            { icon: CalendarDays, label: "Tug‘ilgan sana", value: company.director_birth_date && formatDate(company.director_birth_date) },
            { icon: Building2, label: "Pasport bergan tashkilot", value: company.passport_issuer, wide: true },
            { icon: MapPin, label: "Yashash manzili", value: company.director_address, wide: true },
          ]} />}
        </div>
      )}
    </SidePanel>
  );
}
