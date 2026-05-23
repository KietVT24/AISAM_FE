import type {
  CreateTeamMemberPayload,
  CreateTeamPayload,
  GenericResponse,
  TeamMemberResponseDto,
  TeamResponse,
  TeamStatsResponse,
  UpdateTeamMemberPayload,
  UpdateTeamPayload,
} from "@/types";
import { apiDelete, apiGet, apiPost, apiPut } from "@/service/api";

export const TEAM_PERMISSIONS = [
  "CREATE_TEAM",
  "UPDATE_TEAM",
  "DELETE_TEAM",
  "VIEW_TEAM_DETAILS",
  "VIEW_TEAM_MEMBERS",
  "VIEW_TEAM_MEMBER_DETAILS",
  "ADD_MEMBER",
  "REMOVE_MEMBER",
  "UPDATE_MEMBER_ROLE",
  "UPDATE_MEMBER_PERMISSIONS",
  "INVITE_MEMBER",
  "APPROVE_CONTENT",
  "CREATE_BRAND",
  "UPDATE_BRAND",
  "DELETE_BRAND",
  "CREATE_CONTENT",
  "UPDATE_CONTENT",
  "DELETE_CONTENT",
  "SCHEDULE_CONTENT",
  "VIEW_ANALYTICS",
  "MANAGE_SOCIAL_ACCOUNTS",
] as const;

export const ROLE_PERMISSION_PRESETS: Record<string, string[]> = {
  Vendor: [...TEAM_PERMISSIONS],
  TeamLeader: [
    "VIEW_TEAM_DETAILS",
    "VIEW_TEAM_MEMBERS",
    "VIEW_TEAM_MEMBER_DETAILS",
    "ADD_MEMBER",
    "REMOVE_MEMBER",
    "UPDATE_MEMBER_ROLE",
    "UPDATE_MEMBER_PERMISSIONS",
    "INVITE_MEMBER",
    "APPROVE_CONTENT",
    "CREATE_BRAND",
    "UPDATE_BRAND",
    "CREATE_CONTENT",
    "UPDATE_CONTENT",
    "DELETE_CONTENT",
    "SCHEDULE_CONTENT",
    "VIEW_ANALYTICS",
    "MANAGE_SOCIAL_ACCOUNTS",
  ],
  Marketer: [
    "VIEW_TEAM_DETAILS",
    "VIEW_TEAM_MEMBERS",
    "CREATE_CONTENT",
    "UPDATE_CONTENT",
    "SCHEDULE_CONTENT",
    "VIEW_ANALYTICS",
    "MANAGE_SOCIAL_ACCOUNTS",
  ],
  Designer: [
    "VIEW_TEAM_DETAILS",
    "VIEW_TEAM_MEMBERS",
    "CREATE_CONTENT",
    "UPDATE_CONTENT",
  ],
  Copywriter: [
    "VIEW_TEAM_DETAILS",
    "VIEW_TEAM_MEMBERS",
    "CREATE_CONTENT",
    "UPDATE_CONTENT",
  ],
};

export const TEAM_ROLE_OPTIONS = [
  { label: "Member", backendRole: "Marketer" },
  { label: "Admin", backendRole: "TeamLeader" },
  { label: "Designer", backendRole: "Designer" },
  { label: "Copywriter", backendRole: "Copywriter" },
] as const;

export function getDisplayRole(member: Pick<TeamMemberResponseDto, "role" | "permissions">) {
  const preset = ROLE_PERMISSION_PRESETS[member.role] ?? [];
  const permissions = member.permissions ?? [];
  const hasCustomRestrictedSubset =
    permissions.length > 0 &&
    (permissions.length !== preset.length ||
      permissions.some((permission) => !preset.includes(permission)));

  if (hasCustomRestrictedSubset || (!preset.length && member.role)) return "Viewer";
  if (member.role === "Vendor" || member.role === "TeamLeader") return "Admin";
  if (["Marketer", "Designer", "Copywriter"].includes(member.role)) return "Editor";
  return "Viewer";
}

export function sanitizePermissions(role: string, permissions: string[] = []) {
  const allowed = ROLE_PERMISSION_PRESETS[role] ?? [];
  return permissions.filter((permission) => allowed.includes(permission));
}

export function getDefaultPermissions(role: string) {
  return ROLE_PERMISSION_PRESETS[role] ?? [];
}

export async function fetchUserTeams(): Promise<TeamResponse[]> {
  const response = await apiGet<GenericResponse<TeamResponse[]>>(
    "/api/team/user-teams",
  );

  return response.data ?? [];
}

export async function fetchProfileTeams(profileId: string): Promise<TeamResponse[]> {
  const response = await apiGet<GenericResponse<TeamResponse[]>>(
    `/api/team/vendor/${profileId}?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data ?? [];
}

export async function createTeam(payload: CreateTeamPayload): Promise<TeamResponse> {
  const response = await apiPost<GenericResponse<TeamResponse>, CreateTeamPayload>(
    "/api/team",
    payload,
  );

  return response.data;
}

export async function updateTeam({
  teamId,
  payload,
}: {
  teamId: string;
  payload: UpdateTeamPayload;
}): Promise<TeamResponse> {
  const response = await apiPut<GenericResponse<TeamResponse>, UpdateTeamPayload>(
    `/api/team/${teamId}`,
    payload,
  );

  return response.data;
}

export async function deleteTeam(teamId: string): Promise<unknown> {
  const response = await apiDelete<GenericResponse<unknown>>(`/api/team/${teamId}`);
  return response.data;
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

export async function fetchMyTeamPermissions(teamId: string): Promise<string[]> {
  const response = await apiGet<GenericResponse<string[]>>(
    `/api/team/${teamId}/me/permissions`,
  );

  return response.data ?? [];
}

export async function fetchTeamStats(
  teamId: string,
  profileId: string,
): Promise<TeamStatsResponse> {
  const response = await apiGet<GenericResponse<TeamStatsResponse>>(
    `/api/team/${teamId}/stats?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export async function fetchTeamMember(
  memberId: string,
): Promise<TeamMemberResponseDto> {
  const response = await apiGet<GenericResponse<TeamMemberResponseDto>>(
    `/api/team-members/${memberId}`,
  );

  return response.data;
}

export async function createTeamMember(
  payload: CreateTeamMemberPayload,
): Promise<TeamMemberResponseDto> {
  const sanitizedPayload = {
    ...payload,
    Permissions: sanitizePermissions(payload.Role, payload.Permissions),
  };
  const response = await apiPost<
    GenericResponse<TeamMemberResponseDto>,
    CreateTeamMemberPayload
  >("/api/team-members", sanitizedPayload);

  return response.data;
}

export async function updateTeamMember({
  memberId,
  payload,
}: {
  memberId: string;
  payload: UpdateTeamMemberPayload;
}): Promise<TeamMemberResponseDto> {
  const sanitizedPayload = payload.Role
    ? {
        ...payload,
        Permissions: sanitizePermissions(payload.Role, payload.Permissions),
      }
    : payload;
  const response = await apiPut<
    GenericResponse<TeamMemberResponseDto>,
    UpdateTeamMemberPayload
  >(`/api/team-members/${memberId}`, sanitizedPayload);

  return response.data;
}

export async function deleteTeamMember(memberId: string): Promise<unknown> {
  const response = await apiDelete<GenericResponse<unknown>>(
    `/api/team-members/${memberId}`,
  );

  return response.data;
}
