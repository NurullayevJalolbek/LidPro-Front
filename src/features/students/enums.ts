export enum StudentStatus { Active = "active", Paused = "paused", Completed = "completed" }
export enum Gender { Male = "male", Female = "female" }
export enum Relationship { Mother = "mother", Father = "father", Guardian = "guardian", Other = "other" }

export const statusLabels: Record<StudentStatus, string> = {
  active: "Faol", paused: "Vaqtincha to‘xtatilgan", completed: "Tugatgan",
};
export const genderLabels: Record<Gender, string> = { male: "Erkak", female: "Ayol" };
export const relationshipLabels: Record<Relationship, string> = {
  mother: "Ona", father: "Ota", guardian: "Vasiy", other: "Boshqa",
};
export const studentSections = [
  { path: "/students", label: "O‘quvchilar bazasi", icon: "students" },
  { path: "/students/assignment", label: "O‘quvchilarni biriktirish", icon: "groups" },
  { path: "/students/statistics", label: "O‘quvchilar statistikasi", icon: "chart" },
] as const;
