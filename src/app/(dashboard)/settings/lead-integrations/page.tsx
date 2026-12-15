import { ManagementPage } from "@/features/management/components/management-page";

export const metadata = { title: "Lidlar va integratsiyalar" };

export default async function Page({ searchParams }: {
  searchParams: Promise<{ center?: string | string[] }>;
}) {
  const { center } = await searchParams;
  return <ManagementPage section="leadIntegrations" selected={Array.isArray(center) ? center[0] : center} />;
}
