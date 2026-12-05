"use client";

import { useRouter } from "next/navigation";
import { routes } from "@/constants/routes";
import { useLogout } from "../hooks/use-auth-mutations";

export function LogoutButton() {
  const router = useRouter();
  const logout = useLogout();
  const failure = logout.data?.ok === false ? logout.data.message : undefined;
  const error = logout.isError ? "Sessiya yopilmadi. Qayta urinib ko‘ring." : failure;

  return (
    <div>
      <button
        type="button"
        disabled={logout.isPending}
        className="cursor-pointer rounded-xl border border-brand-border px-4 py-2 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand-focus disabled:cursor-wait disabled:opacity-75"
        onClick={() => logout.mutate(undefined, { onSuccess: (result) => {
          if (result.ok) router.replace(routes.login);
        } })}
      >
        {logout.isPending ? "Chiqilmoqda…" : "Chiqish"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-rose-300">{error}</p>}
    </div>
  );
}
