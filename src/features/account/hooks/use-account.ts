"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  changePassword,
  clearLocalSessionCookie,
  deleteProfile,
  fetchSessions,
  logoutAllSessions,
  updateProfile,
} from "@/services/account/account-service";
import { dashboardQueryKeys } from "@/features/dashboard/hooks/use-dashboard";
import { useAuthStore } from "@/store/auth.store";
import { useProfileStore } from "@/store/profile.store";
import type { ChangePasswordPayload, UpdateProfilePayload } from "@/types";

export const accountQueryKeys = {
  sessions: ["account", "sessions"] as const,
};

export function useAccountSessions() {
  return useQuery({
    queryKey: accountQueryKeys.sessions,
    queryFn: fetchSessions,
    staleTime: 1000 * 60,
  });
}

export function useUpdateActiveProfile(userId?: string) {
  const queryClient = useQueryClient();
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);

  return useMutation({
    mutationFn: ({
      profileId,
      payload,
    }: {
      profileId: string;
      payload: UpdateProfilePayload;
    }) => updateProfile({ profileId, payload }),
    onSuccess: (profile) => {
      setActiveProfile(profile);
      queryClient.invalidateQueries({
        queryKey: dashboardQueryKeys.profiles(userId),
      });
      queryClient.invalidateQueries({
        queryKey: dashboardQueryKeys.overview(profile.id),
      });
    },
  });
}

export function useDeleteActiveProfile(userId?: string) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const resetProfile = useProfileStore((state) => state.resetProfile);

  return useMutation({
    mutationFn: deleteProfile,
    onSuccess: () => {
      resetProfile();
      queryClient.invalidateQueries({
        queryKey: dashboardQueryKeys.profiles(userId),
      });
      router.push("/dashboard");
    },
  });
}

export function useChangePasswordAndLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const resetAuth = useAuthStore((state) => state.reset);
  const resetProfile = useProfileStore((state) => state.resetProfile);

  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => changePassword(payload),
    onSuccess: async () => {
      resetAuth();
      resetProfile();
      localStorage.removeItem("aisam-active-profile");
      sessionStorage.removeItem("aisam-setup");
      queryClient.clear();
      await clearLocalSessionCookie().catch(() => undefined);
      router.replace("/login");
    },
  });
}

export function useLogoutAllSessions() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const resetAuth = useAuthStore((state) => state.reset);
  const resetProfile = useProfileStore((state) => state.resetProfile);

  return useMutation({
    mutationFn: logoutAllSessions,
    onSuccess: () => {
      resetAuth();
      resetProfile();
      queryClient.clear();
      router.replace("/login");
    },
  });
}
