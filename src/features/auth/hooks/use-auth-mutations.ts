"use client";

import { useMutation } from "@tanstack/react-query";
import { loginAction, logoutAction } from "../api/actions";

export function useLogin() {
  return useMutation({ mutationFn: loginAction });
}

export function useLogout() {
  return useMutation({ mutationFn: logoutAction });
}
