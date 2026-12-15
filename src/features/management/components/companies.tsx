"use client";

import { Eye, Pencil, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { CrmIcon } from "@/components/ui/crm-icon";
import { routes } from "@/constants/routes";
import { useManagement } from "../hooks/use-management";
import type { Company } from "../types";
import { CompanyDetail } from "./company-detail";
import { CompanyLogo } from "./company-logo";
import { FailureNotice } from "./form-controls";
import { ListFilter, matchesSearch, matchesStatus, statusFilter, type Filters } from "./list-filter";
import { buttonClass, primaryButtonClass } from "./styles";

type Item = { label: string; value?: string | null };

function DetailsList({ fields }: { fields: Item[] }) {
  return (
    <dl className="crm-company-details">
      {fields.map(({ label, value }) => (
        <div key={label}>
          <dt className="crm-muted text-xs">{label}</dt>
          <dd className="mt-1 break-words text-sm font-medium">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Companies({ center, initial, canManage }: { center: number; initial: Company[]; canManage: boolean }) {
  const [viewId, setViewId] = useState<number | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  const query = useManagement(center, "companies", { ok: true, data: initial });
  const companies = query.data?.ok ? query.data.data : initial;
  const regions = [...new Set(companies.flatMap(({ region }) => region ? [region] : []))].sort((first, second) => first.localeCompare(second, "uz"));
  const rows = companies.filter((company) => matchesSearch(filters.search, company.name, company.director_name, company.tax_id,
    company.phone, company.second_phone, company.district)
    && matchesStatus(company.is_active, filters.status) && (!filters.region || company.region === filters.region));

  return (
    <section className="crm-panel crm-settings-table">
      <div className="crm-settings-toolbar">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-bold tracking-tight">Kompaniyalar</h2>
          <ListFilter value={filters} onChange={setFilters} placeholder="Nomi, direktor, STIR yoki telefon" fields={[
            { name: "region", label: "Viloyat", options: regions.map((region) => ({ value: region, label: region })) },
            statusFilter,
          ]} />
        </div>
        <div className="flex flex-wrap gap-2">
          {canManage && <Link className={primaryButtonClass} href={`${routes.companyCreate}?center=${center}`}>
            <CrmIcon name="plus" className="size-4" /> Yangi kompaniya
          </Link>}
          <button type="button" className="crm-icon-button crm-company-refresh" aria-label="Kompaniyalarni yangilash" title="Kompaniyalarni yangilash"
            aria-busy={query.isFetching} disabled={query.isFetching} onClick={() => void query.refetch()}>
            <RefreshCw size={18} aria-hidden="true" className={query.isFetching ? "motion-safe:animate-spin" : undefined} />
          </button>
        </div>
      </div>
      <div className="crm-settings-records">
        {query.data?.ok === false ? <FailureNotice failure={query.data} /> : (
          <>
            {rows.length === 0 && <EmptyState icon="building" filtered={companies.length > 0}
              details={companies.length ? "Filtrga mos kompaniya topilmadi." : "Bu ish maydonida hali kompaniya qo‘shilmagan."}
              action={companies.length ? <button className={buttonClass} type="button" onClick={() => setFilters({})}>Filtrni tozalash</button> : undefined} />}
            <ul className="grid gap-3">
              {rows.map((company) => (
                <li key={company.id} className="crm-company-record">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <CompanyLogo source={company.logo} />
                      <div className="min-w-0">
                        <h3 className="break-words text-base font-bold">{company.name}</h3>
                        <p className="crm-muted mt-1 break-words text-sm">{[company.director_name, company.district].filter(Boolean).join(" · ") || "—"}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="crm-status" data-active={company.is_active}>{company.is_active ? "Faol" : "Nofaol"}</span>
                      <button type="button" className={buttonClass} onClick={() => setViewId(company.id)}>
                        <Eye size={16} aria-hidden="true" /> Ko‘rish
                      </button>
                      {canManage && <Link href={`${routes.companies}/${company.id}/edit?center=${center}`} className={buttonClass}>
                        <Pencil size={16} aria-hidden="true" /> Tahrirlash
                      </Link>}
                    </div>
                  </div>
                  <DetailsList fields={[
                    { label: "Bank nomi", value: company.bank_name }, { label: "Viloyat", value: company.region },
                    { label: "STIR", value: company.tax_id }, { label: "MFO", value: company.bank_code },
                    { label: "OKED", value: company.activity_code },
                    ...(canManage ? [{ label: "Hisob raqami", value: company.account_number_last4 ? `•••• ${company.account_number_last4}` : null }] : []),
                  ]} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {viewId !== null && <CompanyDetail key={viewId} center={center} id={viewId} close={() => setViewId(null)} />}
    </section>
  );
}
