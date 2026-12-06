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
  [CenterPermission.ManageAccess]: "Foydalanuvchilar va ruxsatlarni boshqarish",
};
