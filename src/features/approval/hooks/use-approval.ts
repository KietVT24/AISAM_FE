"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approveApproval,
  createApprovalRequest,
  fetchApprovals,
  fetchApprovalsByContent,
  fetchPendingApprovals,
  fetchTeamMembers,
  fetchUserTeams,
  formatApprovalNotes,
  rejectApproval,
  updateApprovalRequest,
} from "@/services/approval/approval-service";
import { contentQueryKeys } from "@/features/content/hooks/use-content";
import type { CreateApprovalPayload, TeamMemberResponseDto } from "@/types";

export const approvalQueryKeys = {
  lists: ["approvals"] as const,
  list: (searchTerm = "", status = "") =>
    ["approvals", "list", searchTerm, status] as const,
  pending: ["approvals", "pending"] as const,
  content: (contentId?: string) => ["approvals", "content", contentId] as const,
  teams: ["approvals", "teams"] as const,
  members: (profileId?: string | null) => ["approvals", "members", profileId] as const,
};

export function useApprovals(searchTerm = "", status = "") {
  return useQuery({
    queryKey: approvalQueryKeys.list(searchTerm, status),
    queryFn: () => fetchApprovals({ searchTerm, status }),
    staleTime: 1000 * 60,
  });
}

export function usePendingApprovals() {
  return useQuery({
    queryKey: approvalQueryKeys.pending,
    queryFn: fetchPendingApprovals,
    staleTime: 1000 * 60,
  });
}

export function useContentApprovals(contentId?: string) {
  return useQuery({
    queryKey: approvalQueryKeys.content(contentId),
    queryFn: () => fetchApprovalsByContent(contentId ?? ""),
    enabled: Boolean(contentId),
    staleTime: 1000 * 60,
  });
}

export function useApprovalTeamMembers(profileId?: string | null) {
  const teams = useQuery({
    queryKey: approvalQueryKeys.teams,
    queryFn: fetchUserTeams,
    staleTime: 1000 * 60 * 5,
  });

  const memberQueries = useQueries({
    queries: (teams.data ?? [])
      .filter((team) => !profileId || team.profileId === profileId)
      .map((team) => ({
        queryKey: ["approvals", "members", profileId, team.id] as const,
        queryFn: () => fetchTeamMembers(team.id, profileId ?? team.profileId),
        enabled: Boolean(profileId ?? team.profileId),
        staleTime: 1000 * 60 * 5,
      })),
  });

  const members = memberQueries
    .flatMap((query) => query.data ?? [])
    .filter((member) => member.isActive)
    .filter((member) => {
      const permissions = member.permissions ?? [];
      return (
        member.canApproveContent ||
        member.CanApproveContent ||
        permissions.some((permission) => permission.toUpperCase() === "APPROVE_CONTENT")
      );
    })
    .reduce<TeamMemberResponseDto[]>((unique, member) => {
      if (!unique.some((item) => item.userId === member.userId)) {
        unique.push(member);
      }
      return unique;
    }, []);

  return {
    members,
    isLoading: teams.isLoading || memberQueries.some((query) => query.isLoading),
    isError: teams.isError || memberQueries.some((query) => query.isError),
  };
}

export function useCreateApproval() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateApprovalPayload) => createApprovalRequest(payload),
    onSuccess: (approval) => {
      queryClient.invalidateQueries({ queryKey: approvalQueryKeys.lists });
      queryClient.invalidateQueries({ queryKey: contentQueryKeys.lists });
      queryClient.invalidateQueries({
        queryKey: approvalQueryKeys.content(approval.contentId),
      });
      if (approval.content) {
        queryClient.setQueryData(
          contentQueryKeys.detail(approval.contentId, approval.content.profileId),
          { ...approval.content, status: "PendingApproval" },
        );
      }
    },
  });
}

export function useAppendApprovalComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      approvalId,
      currentNotes,
      author,
      body,
      status,
    }: {
      approvalId: string;
      currentNotes?: string | null;
      author: string;
      body: string;
      status: "Draft" | "PendingApproval" | "Approved" | "Rejected" | "Published";
    }) =>
      updateApprovalRequest({
        approvalId,
        payload: {
          Status: status,
          Notes: formatApprovalNotes(currentNotes, author, body),
        },
      }),
    onSuccess: (approval) => {
      queryClient.invalidateQueries({ queryKey: approvalQueryKeys.lists });
      queryClient.invalidateQueries({
        queryKey: approvalQueryKeys.content(approval.contentId),
      });
    },
  });
}

export function useApproveApproval() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: approveApproval,
    onSuccess: (approval) => {
      queryClient.invalidateQueries({ queryKey: approvalQueryKeys.lists });
      queryClient.invalidateQueries({ queryKey: contentQueryKeys.lists });
      queryClient.invalidateQueries({
        queryKey: approvalQueryKeys.content(approval.contentId),
      });
      if (approval.content) {
        queryClient.setQueryData(
          contentQueryKeys.detail(approval.contentId, approval.content.profileId),
          { ...approval.content, status: "Approved" },
        );
      }
    },
  });
}

export function useRejectApproval() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rejectApproval,
    onSuccess: (approval) => {
      queryClient.invalidateQueries({ queryKey: approvalQueryKeys.lists });
      queryClient.invalidateQueries({ queryKey: contentQueryKeys.lists });
      queryClient.invalidateQueries({
        queryKey: approvalQueryKeys.content(approval.contentId),
      });
    },
  });
}
