"use client";

import { useState } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";
import type { Member } from "../types";
import { EmployeeAvatar } from "./employee-editor";

const columns = [
  { key: "name", label: "F.I.Sh." },
  { key: "login", label: "Login" },
  { key: "phone", label: "Telefon raqami" },
  { key: "companies", label: "Kompaniyalar" },
  { key: "roles", label: "Rollar" },
  { key: "status", label: "Holati" },
] as const;
type SortKey = (typeof columns)[number]["key"];
const collator = new Intl.Collator("uz", { numeric: true, sensitivity: "base" });

function Tags({ labels }: { labels: string[] }) {
  return labels.length ? (
    <div className="flex flex-wrap gap-1.5">
      {labels.map((label, index) => <span className="crm-employee-tag" key={label + index}>{label}</span>)}
    </div>
  ) : <span className="crm-muted">—</span>;
}

export function EmployeeTable({ members, ownerId, companies, roles, onEdit }: {
  members: Member[]; ownerId: number; companies: ReadonlyMap<number, string>;
  roles: ReadonlyMap<number, string>; onEdit: (id: number) => void;
}) {
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean } | null>(null);
  const rows = members.map((member) => ({
    member,
    companies: member.company_ids.flatMap((id) => companies.get(id) ?? []),
    roles: member.id === ownerId ? ["Markaz egasi"] : member.role_ids.flatMap((id) => roles.get(id) ?? []),
  }));

  if (sort) {
    const key = sort.key;
    const sortValue = (row: (typeof rows)[number]) => {
      if (key === "companies" || key === "roles") return row[key].join(", ");
      if (key === "status") return row.member.is_active ? "Faol" : "Nofaol";
      return row.member[key] ?? "";
    };
    rows.sort((first, second) => {
      const a = sortValue(first);
      const b = sortValue(second);
      if (!a || !b) return Number(!a) - Number(!b);
      return collator.compare(a, b) * (sort.descending ? -1 : 1);
    });
  }

  return (
    <div className="crm-employee-table-scroll" role="region" aria-label="Xodimlar ro‘yxati" tabIndex={0}>
      <table className="crm-employee-table">
        <thead><tr>
          {columns.map(({ key, label }) => (
            <th key={key} scope="col" aria-sort={sort?.key === key ? (sort.descending ? "descending" : "ascending") : undefined}>
              <button className="crm-employee-sort" type="button"
                onClick={() => setSort({ key, descending: sort?.key === key && !sort.descending })}>
                {label}<span aria-hidden="true">{sort?.key === key ? (sort.descending ? "↓" : "↑") : "↕"}</span>
              </button>
            </th>
          ))}
          <th scope="col">Amallar</th>
        </tr></thead>
        <tbody>
          {rows.map(({ member, companies: companyNames, roles: roleNames }) => (
            <tr key={member.id}>
              <th scope="row">
                <div className="flex items-center gap-3">
                  <EmployeeAvatar name={member.name} source={member.avatar} />
                  <div className="min-w-0">
                    <span className="block font-semibold">{member.name}</span>
                    {member.position && <span className="crm-muted block text-xs font-normal">{member.position}</span>}
                  </div>
                </div>
              </th>
              <td>{member.login}</td>
              <td className="tabular-nums">{member.phone || "—"}</td>
              <td><Tags labels={companyNames} /></td>
              <td><Tags labels={roleNames} /></td>
              <td><span className="crm-status" data-active={member.is_active}>{member.is_active ? "Faol" : "Nofaol"}</span></td>
              <td>{member.id !== ownerId && (
                <button className="crm-employee-icon" type="button" title="Tahrirlash"
                  aria-label={`${member.name} — tahrirlash`} onClick={() => onEdit(member.id)}>
                  <CrmIcon name="edit" className="size-4" />
                </button>
              )}</td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={7} className="crm-muted text-center">Filtrga mos xodim topilmadi.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
