"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Outcome } from "@/features/management/types";
import { mutateStudent, readStudent, readStudentOptions, readStudentStatistics, readStudents } from "../api/actions";
import type { Filters, StudentMutation } from "../schemas";
import type { Options, Statistics, StudentPageData } from "../types";

export function useStudents(center: number, filters: Filters, initial?: Outcome<StudentPageData>) {
  return useQuery({ queryKey: ["students", center, "list", filters], queryFn: () => readStudents(center, filters), initialData: initial, staleTime: 20_000, retry: false });
}
export function useStudent(center: number, id?: number) {
  return useQuery({ queryKey: ["students", center, "profile", id], queryFn: () => readStudent(center, id!), enabled: id !== undefined, retry: false });
}
export function useStudentOptions(center: number, initial: Outcome<{ data: Options }>) {
  return useQuery({ queryKey: ["students", center, "options"], queryFn: () => readStudentOptions(center), initialData: initial, staleTime: 20_000, retry: false });
}
export function useStudentStatistics(center: number, filters: Filters, initial?: Outcome<{ data: Statistics }>) {
  return useQuery({ queryKey: ["students", center, "statistics", filters], queryFn: () => readStudentStatistics(center, filters), initialData: initial, retry: false });
}
export function useSaveStudent(center: number) {
  const cache = useQueryClient();
  return useMutation({
    networkMode: "always", mutationFn: (input: StudentMutation) => mutateStudent(center, input),
    onSuccess: async (result) => { if (result.ok) await cache.invalidateQueries({ queryKey: ["students", center] }); },
  });
}
