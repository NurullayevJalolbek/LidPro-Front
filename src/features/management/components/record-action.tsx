import { Eye, Trash2 } from "lucide-react";
import { CrmIcon } from "@/components/ui/crm-icon";

const actions = {
  view: { label: "Ko‘rish", icon: <Eye size={16} aria-hidden="true" /> },
  edit: { label: "Tahrirlash", icon: <CrmIcon name="edit" className="size-4" /> },
  remove: { label: "O‘chirish", icon: <Trash2 size={16} aria-hidden="true" /> },
};

export function RecordAction({ action, name, onClick }: { action: keyof typeof actions; name: string; onClick: () => void }) {
  const { label, icon } = actions[action];
  return (
    <button type="button" className={"crm-employee-icon" + (action === "remove" ? " crm-employee-remove" : "")}
      title={label} aria-label={name + " — " + label.toLocaleLowerCase("uz")} aria-haspopup="dialog" onClick={onClick}>
      {icon}
    </button>
  );
}
