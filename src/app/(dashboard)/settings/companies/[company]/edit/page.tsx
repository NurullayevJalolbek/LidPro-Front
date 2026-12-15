import { ManagementPage } from "@/features/management/components/management-page";

export default async function Page({ params, searchParams }: {
  params: Promise<{ company: string }>;
  searchParams: Promise<{ center?: string | string[] }>;
}) {
  const [{ company }, { center }] = await Promise.all([params, searchParams]);
  return <ManagementPage section="companies" companyForm={company} selected={Array.isArray(center) ? center[0] : center} />;
}
