"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardOverview, fetchProfiles } from "@/services/dashboard/dashboard-service";
import { useProfileStore } from "@/store/profile.store";
import type { ProfileResponseDto } from "@/types";

export const dashboardQueryKeys = {
  profiles: (userId?: string) => ["dashboard", "profiles", userId] as const,
  overview: (profileId?: string | null) =>
    ["dashboard", "overview", profileId] as const,
};

export function useProfiles(userId?: string) {
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);

  const query = useQuery<ProfileResponseDto[]>({
    queryKey: dashboardQueryKeys.profiles(userId),
    queryFn: () => fetchProfiles(userId ?? ""),
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (!query.data?.length) {
      return;
    }

    const matchingProfile = query.data.find(
      (profile) => profile.id === activeProfileId,
    );
    setActiveProfile(matchingProfile ?? query.data[0]);
  }, [activeProfileId, query.data, setActiveProfile]);

  return query;
}

export function useDashboardOverview(profileId?: string | null) {
  return useQuery({
    queryKey: dashboardQueryKeys.overview(profileId),
    queryFn: () => fetchDashboardOverview(profileId ?? ""),
    enabled: Boolean(profileId),
    staleTime: 1000 * 60,
  });
}
