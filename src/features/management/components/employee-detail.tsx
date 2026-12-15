import { Building2, CalendarDays, IdCard, MapPin, NotebookPen, Phone, Shield, UserRound, BriefcaseBusiness } from "lucide-react";
import { permissionLabels } from "@/constants/enums";
import { formatDate } from "@/lib/utils";
import type { AccessDirectory, Member } from "../types";
import { EmployeeAvatar } from "./employee-editor";
import { DetailSection, DetailStatus } from "./record-details";
import { SidePanel } from "./side-panel";

function Labels({ names }: { names: string[] }) {
  return names.length ? (
    <ul className="flex flex-wrap gap-1.5">
      {names.map((name, index) => <li className="crm-employee-tag" key={name + index}>{name}</li>)}
    </ul>
  ) : <span className="crm-muted">—</span>;
}

export function EmployeeDetail({ member, directory, onClose }: {
  member: Member; directory: AccessDirectory; onClose: () => void;
}) {
  const owner = member.id === directory.owner.id;
  const roles = owner ? ["Markaz egasi"] : directory.roles.filter(({ id }) => member.role_ids.includes(id)).map(({ name }) => name);
  const companies = directory.companies.filter(({ id }) => member.company_ids.includes(id)).map(({ name }) => name);
  const branches = directory.branches.filter(({ id }) => member.branch_ids.includes(id)).map(({ name }) => name);

  return (
    <SidePanel title="Xodim ma’lumotlari" onClose={onClose}>
      <div className="crm-detail-stack">
        <div className="crm-detail-profile">
          <EmployeeAvatar name={member.name} source={member.avatar} />
          <div className="min-w-0 flex-1">
            <p className="break-words font-semibold">{member.name}</p>
            {(member.position || owner) && <p className="crm-muted text-sm">{member.position || "Markaz egasi"}</p>}
          </div>
          <DetailStatus active={member.is_active} />
        </div>
        <DetailSection title="Profil" fields={[
          { icon: UserRound, label: "F.I.Sh.", value: member.name },
          { icon: IdCard, label: "Login", value: member.login },
          { icon: Phone, label: "Telefon", value: member.phone },
          { icon: CalendarDays, label: "Ishga kirgan sana", value: member.hired_at && formatDate(member.hired_at) },
        ]} />
        <DetailSection title="Ish joyi va ruxsatlar" fields={[
          { icon: BriefcaseBusiness, label: "Lavozim", value: member.position },
          { icon: Shield, label: "Rollar", value: <Labels names={roles} /> },
          { icon: Building2, label: "Kompaniyalar", value: <Labels names={companies} /> },
          { icon: MapPin, label: "Filiallar", value: owner ? "Barcha filiallar" : <Labels names={branches} /> },
          { icon: Shield, label: "Shaxsiy ruxsatlar", value: owner ? "Barcha ruxsatlar" : <Labels names={member.permissions.map((permission) => permissionLabels[permission])} />, wide: true },
        ]} />
        {member.note && <DetailSection title="Qo‘shimcha ma’lumot" fields={[
          { icon: NotebookPen, label: "Izoh", value: <span className="whitespace-pre-wrap">{member.note}</span>, wide: true },
        ]} />}
      </div>
    </SidePanel>
  );
}
