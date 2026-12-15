import { ManagementPage } from "@/features/management/components/management-page";

export default async function Page({ searchParams }: { searchParams: Promise<{ center?: string | string[] }> }) {
  const { center } = await searchParams;
  return <ManagementPage section="companies" companyForm="new" selected={Array.isArray(center) ? center[0] : center} />;
}
