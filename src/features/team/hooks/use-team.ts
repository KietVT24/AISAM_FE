"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTeam,
  createTeamMember,
  deleteTeam,
  deleteTeamMember,
  fetchMyTeamPermissions,
  fetchProfileTeams,
  fetchTeamMembers,
  fetchTeamStats,
  fetchUserTeams,
  updateTeam,
  updateTeamMember,
} from "@/services/team/team-service";
import type {
  CreateTeamMemberPayload,
  CreateTeamPayload,
  UpdateTeamMemberPayload,
  UpdateTeamPayload,
} from "@/types";

export const teamQueryKeys = {
  all: ["teams"] as const,
  userTeams: ["teams", "user"] as const,
  profileTeams: (profileId?: string | null) =>
    ["teams", "profile", profileId] as const,
  members: (teamId?: string | null, profileId?: string | null) =>
    ["teams", "members", teamId, profileId] as const,
  permissions: (teamId?: string | null) => ["teams", "permissions", teamId] as const,
  stats: (teamId?: string | null, profileId?: string | null) =>
    ["teams", "stats", teamId, profileId] as const,
};

export function useUserTeams() {
  return useQuery({
    queryKey: teamQueryKeys.userTeams,
    queryFn: fetchUserTeams,
    staleTime: 1000 * 60 * 5,
  });
}

export function useProfileTeams(profileId?: string | null) {
  return useQuery({
    queryKey: teamQueryKeys.profileTeams(profileId),
    queryFn: () => fetchProfileTeams(profileId ?? ""),
    enabled: Boolean(profileId),
    staleTime: 1000 * 60 * 5,
  });
}

export function useTeamMembers(teamId?: string | null, profileId?: string | null) {
  return useQuery({
    queryKey: teamQueryKeys.members(teamId, profileId),
    queryFn: () => fetchTeamMembers(teamId ?? "", profileId ?? ""),
    enabled: Boolean(teamId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useMyTeamPermissions(teamId?: string | null) {
  return useQuery({
    queryKey: teamQueryKeys.permissions(teamId),
    queryFn: () => fetchMyTeamPermissions(teamId ?? ""),
    enabled: Boolean(teamId),
    staleTime: 1000 * 60,
  });
}

export function useTeamStats(teamId?: string | null, profileId?: string | null) {
  return useQuery({
    queryKey: teamQueryKeys.stats(teamId, profileId),
    queryFn: () => fetchTeamStats(teamId ?? "", profileId ?? ""),
    enabled: Boolean(teamId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useCreateTeam(profileId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTeamPayload) => createTeam(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.profileTeams(profileId),
      });
    },
  });
}

export function useUpdateTeam(profileId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      payload,
    }: {
      teamId: string;
      payload: UpdateTeamPayload;
    }) => updateTeam({ teamId, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.profileTeams(profileId),
      });
    },
  });
}

export function useDeleteTeam(profileId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.profileTeams(profileId),
      });
    },
  });
}

export function useCreateTeamMember(teamId?: string | null, profileId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTeamMemberPayload) => createTeamMember(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.members(teamId, profileId),
      });
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.profileTeams(profileId),
      });
    },
  });
}

export function useUpdateTeamMember(
  teamId?: string | null,
  profileId?: string | null,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string;
      payload: UpdateTeamMemberPayload;
    }) => updateTeamMember({ memberId, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.members(teamId, profileId),
      });
    },
  });
}

export function useDeleteTeamMember(
  teamId?: string | null,
  profileId?: string | null,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTeamMember,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.members(teamId, profileId),
      });
      queryClient.invalidateQueries({
        queryKey: teamQueryKeys.profileTeams(profileId),
      });
    },
  });
}
