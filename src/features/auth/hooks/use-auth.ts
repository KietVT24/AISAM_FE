"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@/types";
import { fetchCurrentUser, login, logout } from "@/service/auth.service";

const authQueryKeys = {
  currentUser: ["auth", "currentUser"] as const,
};

export function useCurrentUser() {
  return useQuery<User>(authQueryKeys.currentUser, fetchCurrentUser, {
    staleTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation(login, {
    onSuccess: (payload) => {
      queryClient.setQueryData(authQueryKeys.currentUser, payload.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation(logout, {
    onSuccess: () => {
      queryClient.removeQueries(authQueryKeys.currentUser);
    },
  });
}

export function useAuthState() {
  const query = useCurrentUser();

  return useMemo(
    () => ({
      isAuthenticated: query.isSuccess,
      isLoading: query.isLoading,
      user: query.data,
      error: query.error,
    }),
    [query.data, query.error, query.isLoading, query.isSuccess],
  );
}
