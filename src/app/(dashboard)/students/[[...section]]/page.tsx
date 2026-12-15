import { notFound } from "next/navigation";
import { StudentPage } from "@/features/students/components/student-page";

export default async function Page({ params, searchParams }: {
  params: Promise<{ section?: string[] }>; searchParams: Promise<{ center?: string | string[] }>;
}) {
  const [{ section = [] }, { center }] = await Promise.all([params, searchParams]);
  const view = section[0] ?? "base";
  if (section.length > 1 || (view !== "base" && view !== "assignment" && view !== "archive" && view !== "statistics")) notFound();
  return <StudentPage view={view} selected={Array.isArray(center) ? center[0] : center} />;
}
