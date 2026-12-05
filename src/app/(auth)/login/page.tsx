import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { routes } from "@/constants/routes";
import { getCurrentUser } from "@/features/auth/api/session";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Tizimga kirish" };

export default async function LoginPage() {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect(routes.home);

  return <LoginForm />;
}
