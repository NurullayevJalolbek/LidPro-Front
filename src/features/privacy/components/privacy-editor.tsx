"use client";

import { useState } from "react";
import { privacyDocuments, privacyLanguages } from "@/constants/enums";
import { FailureNotice, fieldMessage } from "@/features/management/components/form-controls";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import { usePrivacy } from "../hooks/use-privacy";
import type { DocumentName, Language, Policy } from "../types";

const inputClass = "crm-input mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm";
const languages = { uz: "O‘zbekcha", ru: "Русский", en: "English" };
const labels = { organization: "Tashkilot nomi", slug: "URL nomi", email: "Aloqa emaili", phone: "Telefon raqami" };
const fields = { policy: "Maxfiylik siyosati", retention: "Saqlash muddati", deletion: "O‘chirish yo‘riqnomasi" };

export function PrivacyEditor({ center, initial }: { center: number | null; initial: Policy }) {
  const [value, setValue] = useState<Policy>({ ...initial, slug: center === null ? null : initial.slug ?? "" });
  const [published, setPublished] = useState(initial.slug);
  const [lang, setLang] = useState<Language>("uz");
  const [notice, setNotice] = useState("");
  const mutation = usePrivacy();
  const failure = mutation.data && !mutation.data.ok ? mutation.data : null;
  const html = mutation.data?.ok && typeof mutation.data.data === "string" ? mutation.data.data : null;

  function change(next: Policy) {
    setValue(next);
    setNotice("");
    if (html) mutation.reset();
  }

  function submit(preview?: DocumentName) {
    setNotice("");
    mutation.mutate({ center, policy: value, lang, preview }, { onSuccess(result) {
      if (!result.ok) {
        const invalid = privacyLanguages.find(code => fieldMessage(result, "texts." + code));
        if (invalid) setLang(invalid);
      } else if (typeof result.data !== "string") {
        setValue(result.data);
        setPublished(result.data.slug);
        setNotice(center === null ? "LidPro siyosati e’lon qilindi." : "Saqlandi. Faol markaz sahifalari ommaga ochiq.");
      }
    } });
  }

  async function copy(path: string) {
    const url = new URL(path, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Nusxalandi · " + url);
    } catch {
      setNotice(url);
    }
  }

  function error(name: string) {
    const message = fieldMessage(failure, name);
    return message && <span className="crm-error-text block text-xs">{message}</span>;
  }

  return (
    <form className="crm-panel p-4 sm:p-6" onSubmit={event => { event.preventDefault(); submit(); }}>
      <h1 className="text-xl font-semibold">Maxfiylik siyosati{center === null && " · LidPro"}</h1>
      <p className="crm-muted mt-2 text-sm">Kiritilgan ma’lumotlar ommaga ko‘rinadi. Email yoki telefon kiriting.
        {center !== null && " URL nomini birinchi saqlashdan so‘ng o‘zgartirib bo‘lmaydi."}</p>
      <fieldset disabled={mutation.isPending} className="mt-5 grid min-w-0 gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {(["organization", "slug", "email", "phone"] as const).map(name =>
            name === "slug" && center === null ? null :
              <label className="text-sm" key={name}>{labels[name]}
                <input className={inputClass} value={value[name] ?? ""} readOnly={name === "slug" && !!published}
                  placeholder={name === "slug" ? "devora-academy" : undefined}
                  onChange={event => change({ ...value, [name]: event.target.value || (name === "organization" || name === "slug" ? "" : null) })} />
                {error(name)}
              </label>)}
        </div>
        <div className="flex flex-wrap gap-2">
          {privacyLanguages.map(code => <button key={code} type="button" aria-pressed={lang === code}
            className={lang === code ? primaryButtonClass : buttonClass}
            onClick={() => { setLang(code); if (html) mutation.reset(); }}>
            {languages[code]}{fieldMessage(failure, "texts." + code) && " !"}
          </button>)}
        </div>
        <p className="crm-muted text-xs">Bo‘lim sarlavhasini yangi qatorda ## bilan boshlang. HTML teglar olib tashlanadi.</p>
        {(["policy", "retention", "deletion"] as const).map(name =>
          <label key={name} className="text-sm">{fields[name]}
            <textarea className={inputClass} rows={name === "policy" ? 14 : name === "deletion" ? 8 : 3}
              value={value.texts[lang][name]} lang={lang}
              onChange={event => change({ ...value, texts: { ...value.texts,
                [lang]: { ...value.texts[lang], [name]: event.target.value } } })} />
            {error("texts." + lang + "." + name)}
          </label>)}
        {privacyDocuments.map(doc => {
          const path = "/" + doc + (published ? "/" + published : "");
          return <div key={doc} className="flex flex-wrap items-center gap-2">
            <button className={buttonClass} type="button" onClick={() => submit(doc)}>
              {doc === "privacy-policy" ? "Siyosat" : "Yo‘riqnoma"} · Oldindan ko‘rish
            </button>
            {(published || center === null) && <>
              <button className={buttonClass} type="button" onClick={() => copy(path)}>URL nusxalash</button>
              <a href={path + "?lang=" + lang} target="_blank" rel="noreferrer" className="break-all text-sm underline">{path}</a>
            </>}
          </div>;
        })}
        {failure && <FailureNotice failure={failure} />}
        {mutation.isError && <p role="alert">So‘rov bajarilmadi. Qayta urinib ko‘ring.</p>}
        {notice && <p role="status" className="break-all text-sm">{notice}</p>}
        <button className={primaryButtonClass + " justify-self-start"} type="submit">
          {mutation.isPending ? "Kuting…" : "Saqlash va e’lon qilish"}
        </button>
        {html && <iframe title="Oldindan ko‘rish" className="h-[65vh] w-full rounded-xl bg-white" sandbox="" srcDoc={html} />}
      </fieldset>
    </form>
  );
}
