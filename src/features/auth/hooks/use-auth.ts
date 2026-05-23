"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type {
  ForgotPasswordPayload,
  LoginCredentials,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from "@/types";
import {
  fetchCurrentUser,
  forgotPassword,
  login,
  logout,
  register,
  resetPassword,
} from "@/service/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useProfileStore } from "@/store/profile.store";

const authQueryKeys = {
  currentUser: ["auth", "currentUser"] as const,
};

export function useCurrentUser() {
  const setUser = useAuthStore((state) => state.setUser);
  const setStatus = useAuthStore((state) => state.setStatus);

  const query = useQuery<User>({
    queryKey: authQueryKeys.currentUser,
    queryFn: fetchCurrentUser,
    staleTime: 1000 * 60 * 5,
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (query.isLoading) {
      setStatus("loading");
      return;
    }

    if (query.isSuccess) {
      setUser(query.data);
      return;
    }

    if (query.isError) {
      setUser(null);
    }
  }, [query.data, query.isError, query.isLoading, query.isSuccess, setStatus, setUser]);

  return query;
}

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (payload: LoginCredentials) => login(payload),
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(authQueryKeys.currentUser, user);
      router.push("/dashboard");
    },
  });
}

export function useRegister() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(authQueryKeys.currentUser, user);
      router.push("/dashboard");
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const reset = useAuthStore((state) => state.reset);
  const resetProfile = useProfileStore((state) => state.resetProfile);

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      reset();
      resetProfile();
      queryClient.removeQueries({ queryKey: authQueryKeys.currentUser });
      router.push("/login");
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPassword(payload),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPassword(payload),
  });
}

export function useAuthState() {
  const { user, status } = useAuthStore();

  return {
    isAuthenticated: status === "authenticated",
    isLoading: status === "idle" || status === "loading",
    user,
    status,
  };
}
