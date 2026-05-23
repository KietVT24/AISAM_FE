import type {
  ChangePasswordPayload,
  GenericResponse,
  ProfileResponseDto,
  SessionDto,
  UpdateProfilePayload,
} from "@/types";
import { apiDelete, apiGet, apiPost, apiPut } from "@/service/api";

export async function updateProfile({
  profileId,
  payload,
}: {
  profileId: string;
  payload: UpdateProfilePayload;
}): Promise<ProfileResponseDto> {
  const formData = new FormData();

  if (payload.Name !== undefined) formData.append("Name", payload.Name);
  if (payload.ProfileType !== undefined) {
    formData.append("ProfileType", String(payload.ProfileType));
  }
  if (payload.CompanyName !== undefined) {
    formData.append("CompanyName", payload.CompanyName);
  }
  if (payload.Bio !== undefined) formData.append("Bio", payload.Bio);
  if (payload.AvatarUrl !== undefined) {
    formData.append("AvatarUrl", payload.AvatarUrl);
  }
  if (payload.AvatarFile) formData.append("AvatarFile", payload.AvatarFile);

  const response = await apiPut<GenericResponse<ProfileResponseDto>, FormData>(
    `/api/profiles/${profileId}`,
    formData,
  );

  return response.data;
}

export async function deleteProfile(profileId: string): Promise<boolean> {
  const response = await apiDelete<GenericResponse<boolean>>(
    `/api/profiles/${profileId}`,
  );

  return response.data;
}

export async function changePassword(
  payload: ChangePasswordPayload,
): Promise<string> {
  const response = await apiPost<GenericResponse<null>, ChangePasswordPayload>(
    "/api/auth/change-password",
    payload,
  );

  return response.message;
}

export async function fetchSessions(): Promise<SessionDto[]> {
  const response = await apiGet<GenericResponse<SessionDto[]>>(
    "/api/auth/sessions",
  );

  return response.data ?? [];
}

export async function logoutAllSessions(): Promise<string> {
  const response = await apiPost<GenericResponse<null>>(
    "/api/auth/logout-all",
    {},
  );

  return response.message;
}

export async function clearLocalSessionCookie(): Promise<void> {
  await apiDelete<GenericResponse<unknown>>("/api/auth/logout");
}
