import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { Outcome } from "@/features/management/types";
import { changeSchedule, readWeek } from "../api/actions";
import type { Command } from "../schemas";
import type { Week } from "../types";
import { monday } from "../time";

export function useSchedule(center: number, initial: Week) {
  const cache = useQueryClient();
  const [branch, setBranch] = useState(initial.branch_id ?? undefined);
  const [day, setDay] = useState(initial.day);
  const start = monday(day);
  const root = ["schedule", center];
  const query = useQuery<Outcome<Week>>({
    queryKey: [...root, branch, start],
    queryFn: () => readWeek(center, branch, day),
    initialData:
      branch === initial.branch_id && start === initial.monday ? { ok: true, data: initial } : undefined,
    staleTime: 15000,
    refetchInterval: 60000,
    retry: false,
  });
  const save = useMutation({
    mutationFn: (input: Command) => changeSchedule(center, input),
    onSuccess: async (result, input) => {
      if (result.ok) {
        if (input.kind === "lesson") setDay(input.day);
        await cache.invalidateQueries({ queryKey: root });
      } else if (result.status === 409) await query.refetch();
    },
  });
  return { branch, setBranch, day, setDay, query, save };
}
