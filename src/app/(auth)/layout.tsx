import type { ReactNode } from "react";
import "@/features/auth/components/login.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="login-screen">
      <div className="backdrop" aria-hidden="true">
        <div className="facets facets--left"><span /><span /><span /></div>
        <div className="facets facets--right"><span /><span /><span /></div>
      </div>
      {children}
    </div>
  );
}
