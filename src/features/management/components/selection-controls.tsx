import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";

export function CrmSelect({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <span className={"crm-select " + (className ?? "")}>
      <select {...props} className="crm-input">{children}</select>
      <CrmIcon name="chevron" className="crm-select-chevron" />
    </span>
  );
}

export function CrmCheckbox(props: Omit<ComponentProps<"input">, "type" | "className">) {
  return (
    <span className="crm-checkbox">
      <input {...props} type="checkbox" />
      <span className="crm-checkbox-mark" aria-hidden="true"><Check size={13} strokeWidth={2.5} /></span>
    </span>
  );
}
