const crmDateTime = new Intl.DateTimeFormat("uz-UZ", {
  timeZone: "Asia/Samarkand",
  dateStyle: "short",
  timeStyle: "short",
});

export function formatDateTime(value: string): string {
  return crmDateTime.format(new Date(value));
}

const crmDate = new Intl.DateTimeFormat("uz-UZ", { timeZone: "UTC", dateStyle: "medium" });

const crmNumericDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric",
});

export function formatDate(value: string, style: "medium" | "numeric" = "medium"): string {
  return (style === "numeric" ? crmNumericDate : crmDate).format(new Date(value));
}

export const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];
export function dateLabel(day: string) {
  const [year, month, n] = day.split("-");
  return Number(n) + "-" + months[Number(month) - 1] + " " + year;
}
