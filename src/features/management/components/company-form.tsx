"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { prepareCrmImage } from "@/lib/prepare-crm-image";
import { routes } from "@/constants/routes";
import type { ManagementMutation } from "../schemas/management";
import type { Company, Failure, RegionOption } from "../types";
import { bankFields, contactFields, directorFields, identityFields } from "./company-fields";
import { fieldMessage, ManagementForm, TextField, ToggleField, value } from "./form-controls";
import { CompanyLogo } from "./company-logo";
import { CoordinateFields, readCoordinates } from "./coordinate-fields";
import { CrmSelect } from "./selection-controls";
import { buttonClass } from "./styles";

const organizationAddress = { key: "address", label: "Asosiy ofis manzili" } as const;

function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="crm-company-fieldset">
      <legend>{title}</legend>
      <div className="crm-company-fields">{children}</div>
    </fieldset>
  );
}

export function CompanyForm({ center, company, locations }: {
  center: number; company?: Company; locations: RegionOption[];
}) {
  const router = useRouter();
  const logoHintId = useId();
  const [logo, setLogo] = useState<string | null>();
  const [logoError, setLogoError] = useState("");
  const [preparingLogo, setPreparingLogo] = useState(false);
  const logoPreview = logo === undefined ? company?.logo : logo;
  const [province, setProvince] = useState(company?.region_id ?? 0);
  const [locality, setLocality] = useState(company?.locality_id ?? 0);
  const [locationChanged, setLocationChanged] = useState(false);
  const provinceOptions = locations.filter((item) => item.region_id === null);
  const directIds = new Set(locations.filter((item) => item.region_id === province).map((item) => item.id));
  const localityOptions = locations.filter(({ id, region_id }) =>
    directIds.has(id) || (region_id !== null && directIds.has(region_id)));
  const back = `${routes.companies}?center=${center}`;

  async function selectLogo(file: File) {
    setLogoError("");
    setPreparingLogo(true);
    try {
      setLogo(await prepareCrmImage(file, "logo"));
    } catch (error) {
      setLogoError(error instanceof Error ? error.message : "Logoni tayyorlab bo‘lmadi.");
    } finally {
      setPreparingLogo(false);
    }
  }

  function collect(form: FormData): ManagementMutation {
    const text = (key: string) => value(form, key).trim() || null;
    const input = {
      name: value(form, "name"),
      logo,
      tax_id: text("tax_id"),
      bank_name: text("bank_name"),
      bank_code: text("bank_code"),
      activity_code: text("activity_code"),
      account_number: text("account_number"),
      director_name: text("director_name"),
      phone: text("phone"),
      second_phone: text("second_phone"),
      address: text("address"),
      ...readCoordinates(form),
      passport_series: text("passport_series"),
      passport_number: text("passport_number"),
      passport_issued_at: text("passport_issued_at"),
      passport_issuer: text("passport_issuer"),
      director_address: text("director_address"),
      director_birth_date: text("director_birth_date"),
      is_active: form.has("is_active"),
      ...(locationChanged || !company ? { region_id: province || null, locality_id: locality || null } : {}),
    };
    return company ? { operation: "updateCompany", id: company.id, input } : { operation: "createCompany", input };
  }

  function renderFields(fields: typeof bankFields, failure: Failure | null) {
    return fields.map(({ key, label, type, length }) => {
      if (length) {
        const error = fieldMessage(failure, key);
        return (
          <label key={key} className="min-w-0 text-sm font-medium">
            {label}
            <input type="text" inputMode="numeric" maxLength={length} name={key} defaultValue={company?.[key] ?? ""}
              aria-invalid={Boolean(error)} aria-describedby={error ? `company-${key}-error` : undefined}
              className="crm-input mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm" />
            {error && <span id={`company-${key}-error`} className="crm-error-text mt-1 block text-xs">{error}</span>}
          </label>
        );
      }
      return <TextField key={key} name={key} label={label} type={type} value={company?.[key]} failure={failure} required={key === "name"} />;
    });
  }

  return (
    <div className="grid gap-4">
      <div className="crm-panel flex items-center gap-3 p-4">
        <Link href={back} className={buttonClass} aria-label="Kompaniyalar ro‘yxatiga qaytish">
          <ArrowLeft size={17} aria-hidden="true" />
        </Link>
        <h2 className="text-xl font-bold">{company ? "Kompaniyani tahrirlash" : "Yangi kompaniya"}</h2>
      </div>
      <section className="crm-panel crm-company-form">
        <ManagementForm center={center} collect={collect} blocked={preparingLogo} onSaved={() => router.replace(back)}>
          {(failure) => (
            <>
              <FieldGroup title="Bank ma’lumotlari">{renderFields(bankFields, failure)}</FieldGroup>
              <FieldGroup title="Asosiy ma’lumotlar">
                {renderFields(identityFields, failure)}
                <div className="grid min-w-0 gap-2 sm:col-span-full">
                  <div className="flex flex-wrap items-center gap-3">
                    <CompanyLogo source={logoPreview} />
                    <label className="min-w-0 text-sm font-medium">
                      Kompaniya logosi
                      <input type="file" className="crm-employee-file mt-1 block w-full max-w-xs text-xs"
                        accept="image/png,image/jpeg,image/webp" disabled={preparingLogo} aria-describedby={logoHintId}
                        aria-invalid={Boolean(logoError || fieldMessage(failure, "logo"))}
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0];
                          event.currentTarget.value = "";
                          if (file) void selectLogo(file);
                        }} />
                    </label>
                    {logoPreview && <button className={buttonClass} type="button" disabled={preparingLogo}
                      onClick={() => { setLogo(null); setLogoError(""); }}>Logoni olib tashlash</button>}
                  </div>
                  <p id={logoHintId} className={logoError || fieldMessage(failure, "logo") ? "crm-error-text text-xs" : "crm-muted text-xs"} aria-live="polite">
                    {preparingLogo ? "Logo tayyorlanmoqda…" : logoError || fieldMessage(failure, "logo") || "PNG, JPEG yoki WebP · 10 MB gacha"}
                  </p>
                </div>
              </FieldGroup>
              <FieldGroup title="Aloqa ma’lumotlari">{renderFields(contactFields, failure)}</FieldGroup>
              <FieldGroup title="Asosiy ofis manzili">
                <label className="crm-filter-field">
                  Viloyat
                  <CrmSelect name="region_id" value={province}
                    aria-invalid={Boolean(fieldMessage(failure, "region_id"))}
                    onChange={(event) => {
                      setProvince(Number(event.target.value));
                      setLocality(0);
                      setLocationChanged(true);
                    }}>
                    <option value={0}>Tanlang</option>
                    {provinceOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </CrmSelect>
                  {fieldMessage(failure, "region_id") && <span className="crm-error-text text-xs">{fieldMessage(failure, "region_id")}</span>}
                </label>
                <label className="crm-filter-field">
                  Shahar yoki tuman
                  <CrmSelect name="locality_id" value={locality} disabled={!province}
                    aria-invalid={Boolean(fieldMessage(failure, "locality_id"))}
                    onChange={(event) => {
                      setLocality(Number(event.target.value));
                      setLocationChanged(true);
                    }}>
                    <option value={0}>Tanlang</option>
                    {localityOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </CrmSelect>
                  {fieldMessage(failure, "locality_id") && <span className="crm-error-text text-xs">{fieldMessage(failure, "locality_id")}</span>}
                </label>
                {renderFields([organizationAddress], failure)}
                {!locationChanged && !company?.region_id && (company?.region || company?.district) && (
                  <p className="crm-muted text-sm md:col-span-full">Saqlangan hudud · {[company.region, company.district].filter(Boolean).join(", ")}</p>
                )}
              </FieldGroup>
              <FieldGroup title="Direktor hujjatlari">{renderFields(directorFields, failure)}</FieldGroup>
              <FieldGroup title="Holati"><ToggleField checked={company?.is_active ?? true} failure={failure} /></FieldGroup>
              <fieldset className="crm-company-fieldset">
                <legend>Asosiy ofis lokatsiyasi</legend>
                <CoordinateFields initial={company} failure={failure} />
              </fieldset>
            </>
          )}
        </ManagementForm>
      </section>
    </div>
  );
}
