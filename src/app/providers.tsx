"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NetworkStatusProvider } from "@/features/network/components/network-status-provider";
import { useState, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return <QueryClientProvider client={queryClient}><NetworkStatusProvider>{children}</NetworkStatusProvider></QueryClientProvider>;
}
