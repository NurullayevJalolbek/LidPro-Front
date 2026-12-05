import { redirect } from "next/navigation";
import { routes } from "@/constants/routes";

export default async function LegacyPage({ searchParams }: { searchParams: Promise<{ center?: string | string[] }> }) {
  const { center } = await searchParams;
  const selected = Array.isArray(center) ? center[0] : center;
  redirect(selected ? `${routes.branches}?center=${encodeURIComponent(selected)}` : routes.branches);
}
