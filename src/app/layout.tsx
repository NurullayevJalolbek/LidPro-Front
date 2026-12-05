import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LidPro CRM",
    template: "%s | LidPro CRM",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz" className="scheme-dark">
      <body className="min-h-dvh bg-brand-navy font-sans text-[#f5f6ff] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
