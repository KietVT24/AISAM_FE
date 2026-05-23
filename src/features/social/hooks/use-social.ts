"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  completeSocialOAuth,
  fetchSocialConnections,
  linkSocialTargets,
  startSocialOAuth,
} from "@/services/social/social-service";

export const socialQueryKeys = {
  lists: ["social-connections"] as const,
  list: (profileId?: string | null) =>
    ["social-connections", profileId] as const,
};

export function useSocialConnections(profileId?: string | null) {
  return useQuery({
    queryKey: socialQueryKeys.list(profileId),
    queryFn: () => fetchSocialConnections(profileId ?? ""),
    enabled: Boolean(profileId),
    staleTime: 1000 * 60,
  });
}

export function useStartSocialOAuth() {
  return useMutation({
    mutationFn: startSocialOAuth,
  });
}

export function useCompleteSocialOAuth() {
  return useMutation({
    mutationFn: completeSocialOAuth,
  });
}

export function useLinkSocialTargets() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: linkSocialTargets,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: socialQueryKeys.lists });
    },
  });
}
