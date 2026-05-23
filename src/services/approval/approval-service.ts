import type {
  ApprovalResponseDto,
  CreateApprovalPayload,
  GenericResponse,
  PagedResult,
  TeamMemberResponseDto,
  TeamResponse,
  UpdateApprovalPayload,
} from "@/types";
import { apiGet, apiPost, apiPut } from "@/service/api";

interface ApprovalListParams {
  page?: number;
  pageSize?: number;
  searchTerm?: string;
  status?: string;
  contentId?: string;
  approverId?: string;
}

export async function fetchApprovals(
  params: ApprovalListParams = {},
): Promise<PagedResult<ApprovalResponseDto>> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? 20),
    sortBy: "createdAt",
    sortDescending: "true",
  });

  if (params.searchTerm) query.set("searchTerm", params.searchTerm);
  if (params.status) query.set("status", params.status);
  if (params.contentId) query.set("contentId", params.contentId);
  if (params.approverId) query.set("approverId", params.approverId);

  const response = await apiGet<GenericResponse<PagedResult<ApprovalResponseDto>>>(
    `/api/approvals?${query.toString()}`,
  );

  return response.data;
}

export async function fetchPendingApprovals(): Promise<
  PagedResult<ApprovalResponseDto>
> {
  const response = await apiGet<GenericResponse<PagedResult<ApprovalResponseDto>>>(
    "/api/approvals/pending?page=1&pageSize=20",
  );

  return response.data;
}

export async function fetchApprovalsByContent(
  contentId: string,
): Promise<ApprovalResponseDto[]> {
  const response = await apiGet<GenericResponse<ApprovalResponseDto[]>>(
    `/api/approvals/content/${contentId}`,
  );

  return response.data;
}

export async function createApprovalRequest(
  payload: CreateApprovalPayload,
): Promise<ApprovalResponseDto> {
  const response = await apiPost<
    GenericResponse<ApprovalResponseDto>,
    CreateApprovalPayload
  >("/api/approvals", payload);

  return response.data;
}

export async function updateApprovalRequest({
  approvalId,
  payload,
}: {
  approvalId: string;
  payload: UpdateApprovalPayload;
}): Promise<ApprovalResponseDto> {
  const response = await apiPut<GenericResponse<ApprovalResponseDto>>(
    `/api/approvals/${approvalId}`,
    payload,
  );

  return response.data;
}

export async function approveApproval({
  approvalId,
  notes,
}: {
  approvalId: string;
  notes?: string;
}): Promise<ApprovalResponseDto> {
  const response = await apiPost<GenericResponse<ApprovalResponseDto>, string>(
    `/api/approvals/${approvalId}/approve`,
    notes ?? "",
  );

  return response.data;
}

export async function rejectApproval({
  approvalId,
  notes,
}: {
  approvalId: string;
  notes?: string;
}): Promise<ApprovalResponseDto> {
  const response = await apiPost<GenericResponse<ApprovalResponseDto>, string>(
    `/api/approvals/${approvalId}/reject`,
    notes ?? "",
  );

  return response.data;
}

export async function fetchUserTeams(): Promise<TeamResponse[]> {
  const response = await apiGet<GenericResponse<TeamResponse[]>>(
    "/api/team/user-teams",
  );

  return response.data ?? [];
}

export async function fetchTeamMembers(
  teamId: string,
  profileId: string,
): Promise<TeamMemberResponseDto[]> {
  const response = await apiGet<GenericResponse<TeamMemberResponseDto[]>>(
    `/api/team/${teamId}/members?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data ?? [];
}

export function formatApprovalNotes(
  existingNotes: string | null | undefined,
  author: string,
  nextNote: string,
): string {
  const entry = `[${new Date().toISOString()}] ${author}: ${nextNote.trim()}`;
  return [existingNotes?.trim(), entry].filter(Boolean).join("\n");
}

export function parseApprovalNotes(notes?: string | null) {
  if (!notes?.trim()) return [];

  return notes
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^\[(.+?)\]\s*(.*?):\s*(.*)$/);
      return {
        id: line,
        timestamp: match?.[1] ?? "",
        author: match?.[2] ?? "Comment",
        body: match?.[3] ?? line,
      };
    });
}
