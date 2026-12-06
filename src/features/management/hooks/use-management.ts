"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { readManagement, saveManagement } from "../api/actions";
import type { ManagementMutation } from "../schemas/management";
import type { Outcome, Section, SectionData } from "../types";

export function useManagement<T extends Section>(center: number, section: T, initial: Outcome<SectionData[T]>) {
  return useQuery({
    queryKey: ["management", center, section],
    queryFn: () => readManagement(center, section),
    initialData: initial,
    staleTime: 30_000,
    retry: false,
  });
}

export function useManagementSave(center: number) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    networkMode: "always",
    mutationFn: (payload: ManagementMutation) => saveManagement(center, payload),
    onSuccess: async (result, payload) => {
      if (!result.ok) return;
      await queryClient.invalidateQueries({ queryKey: ["management", center] });
      if (payload.operation === "updateCenter") router.refresh();
    },
  });
}
