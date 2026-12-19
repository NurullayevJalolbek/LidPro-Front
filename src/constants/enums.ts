export enum RoleType {
  SuperAdmin = "super-admin",
  Admin = "admin",
}

export const roleLabels: Record<RoleType, string> = {
  [RoleType.SuperAdmin]: "Super-admin",
  [RoleType.Admin]: "Admin",
};

export enum CenterPermission {
  ViewCenter = "center.view",
  EditCenter = "center.update",
  ViewBranches = "branches.view",
  CreateBranch = "branches.create",
  EditBranch = "branches.update",
  ViewCompanies = "companies.view",
  ManageCompanies = "companies.manage",
  ViewSchedule = "schedule.view",
  ManageSchedule = "schedule.manage",
  ViewLeads = "leads.view",
  ManageLeads = "leads.manage",
  ManageLeadSettings = "leads.settings",
  ViewStudents = "students.view",
  EditStudents = "students.manage",
  AssignStudents = "students.assign",
  StudentDocuments = "students.documents",
  StudentWorkbook = "students.workbook",
  ManageAccess = "access.manage",
}

export const permissionLabels: Record<CenterPermission, string> = {
  [CenterPermission.ViewCenter]: "Markaz ma’lumotlarini ko‘rish",
  [CenterPermission.EditCenter]: "Markaz ma’lumotlarini tahrirlash",
  [CenterPermission.ViewBranches]: "Biriktirilgan filiallarni ko‘rish",
  [CenterPermission.CreateBranch]: "Filial yaratish",
  [CenterPermission.EditBranch]: "Biriktirilgan filiallarni tahrirlash",
  [CenterPermission.ViewCompanies]: "Kompaniyalarni ko‘rish",
  [CenterPermission.ManageCompanies]: "Kompaniyalarni boshqarish",
  [CenterPermission.ViewSchedule]: "Shaxmatkani ko‘rish",
  [CenterPermission.ManageSchedule]: "Dars jadvali, xona va guruhlarni boshqarish",
  [CenterPermission.ViewLeads]: "Lidlarni ko‘rish",
  [CenterPermission.ManageLeads]: "Lidlarni boshqarish",
  [CenterPermission.ManageLeadSettings]: "Lidlar integratsiyasini sozlash",
  [CenterPermission.ViewStudents]: "O‘quvchilarni ko‘rish",
  [CenterPermission.EditStudents]: "O‘quvchilarni boshqarish",
  [CenterPermission.AssignStudents]: "O‘quvchilarni guruhga biriktirish",
  [CenterPermission.StudentDocuments]: "O‘quvchi hujjatlarini ko‘rish",
  [CenterPermission.StudentWorkbook]: "O‘quvchilar Excel fayllarini boshqarish",
  [CenterPermission.ManageAccess]: "Foydalanuvchilar va ruxsatlarni boshqarish",
};

export enum PositionType {
  Teacher = "teacher",
  Administration = "administration",
  Technical = "technical",
}

export const positionTypeLabels: Record<PositionType, string> = {
  [PositionType.Teacher]: "O‘qituvchilar",
  [PositionType.Administration]: "Ma’muriyat",
  [PositionType.Technical]: "Texnik xodimlar",
};

export const privacyLanguages = ["uz", "ru", "en"] as const;
export const privacyDocuments = ["privacy-policy", "data-deletion"] as const;
