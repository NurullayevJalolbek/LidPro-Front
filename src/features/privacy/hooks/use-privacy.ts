import { useMutation } from "@tanstack/react-query";
import { submitPolicy } from "../api/actions";

export function usePrivacy() {
  return useMutation({ mutationFn: submitPolicy });
}
