import { ManagementPage } from "@/features/management/components/management-page";

export const metadata = { title: "Maxfiylik siyosati" };

export default async function Page({ searchParams }: {
  searchParams: Promise<{ center?: string | string[] }>;
}) {
  const { center } = await searchParams;
  return <ManagementPage section="privacy" selected={Array.isArray(center) ? center[0] : center} />;
}
