import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Detail = { icon: LucideIcon; label: string; value?: ReactNode; wide?: boolean };

export function DetailSection({ title, fields }: { title: string; fields: Detail[] }) {
  return (
    <section className="crm-detail-section">
      <h3 className="crm-detail-heading">{title}</h3>
      <dl className="crm-detail-fields">
        {fields.map(({ icon: Icon, label, value, wide }) => (
          <div key={label} className="crm-detail-field" data-wide={wide || undefined}>
            <dt>
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </dt>
            <dd>{value || <span className="crm-muted">—</span>}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function DetailStatus({ active }: { active: boolean }) {
  return <span className="crm-status" data-active={active}>{active ? "Faol" : "Nofaol"}</span>;
}
