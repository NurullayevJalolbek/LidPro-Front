export const days = ["Dush", "Sesh", "Chor", "Pay", "Jum", "Shan", "Yak"];
const months = [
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
export const shift = (date: string, n: number) =>
  new Date(Date.parse(date) + 86400000 * n).toISOString().slice(0, 10);
export const weekday = (date: string) => (new Date(date).getUTCDay() + 6) % 7;
export const monday = (date: string) => shift(date, -weekday(date));
export const clock = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
export const slots = Array.from({ length: 97 }, (_, i) => i * 15);
export function localTime() {
  const iso = new Date(Date.now() + 5 * 3600000).toISOString();
  return { day: iso.slice(0, 10), minutes: Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16)) };
}
