import { Building2 } from "lucide-react";

export function CompanyLogo({ source }: { source?: string | null }) {
  return (
    <span className="crm-company-symbol shrink-0 overflow-hidden" aria-hidden="true">
      {source ? (
        // Uploaded logos are validated data URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={source} alt="" className="size-full object-contain p-1" />
      ) : <Building2 size={21} />}
    </span>
  );
}
