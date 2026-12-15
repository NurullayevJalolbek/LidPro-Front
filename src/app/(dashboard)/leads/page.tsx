import { LeadPage } from "@/features/leads/components/lead-page";

export const metadata = { title: "Lidlar" };

export default async function Page({ searchParams }: {
  searchParams: Promise<{ center?: string | string[] }>;
}) {
  const { center } = await searchParams;
  return <LeadPage selected={Array.isArray(center) ? center[0] : center} />;
}
