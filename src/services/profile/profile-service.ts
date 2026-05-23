import type {
  CreateProfilePayload,
  GenericResponse,
  ProfileResponseDto,
} from "@/types";
import { apiPost } from "@/service/api";

export async function createProfile(
  payload: CreateProfilePayload,
): Promise<ProfileResponseDto> {
  const formData = new FormData();

  formData.append("Name", payload.name);
  formData.append("ProfileType", String(payload.profileType));

  if (payload.companyName) {
    formData.append("CompanyName", payload.companyName);
  }

  if (payload.bio) {
    formData.append("Bio", payload.bio);
  }

  if (payload.avatarFile) {
    formData.append("AvatarFile", payload.avatarFile);
  }

  const response = await apiPost<GenericResponse<ProfileResponseDto>, FormData>(
    `/api/profiles/user/${payload.userId}`,
    formData,
  );

  return response.data;
}
