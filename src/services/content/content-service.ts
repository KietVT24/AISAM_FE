import type {
  ContentResponseDto,
  CreateContentPayload,
  GenericResponse,
  PagedResult,
  SocialIntegrationDto,
  UpdateContentPayload,
  UploadFileResponse,
} from "@/types";
import { apiDelete, apiGet, apiPost, apiPut } from "@/service/api";

interface ContentListParams {
  profileId: string;
  brandId: string;
  page?: number;
  pageSize?: number;
  searchTerm?: string;
  status?: string;
  adType?: string;
}

export async function fetchContents(
  params: ContentListParams,
): Promise<PagedResult<ContentResponseDto>> {
  const query = new URLSearchParams({
    profileId: params.profileId,
    brandId: params.brandId,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? 12),
    sortBy: "updatedAt",
    sortDescending: "true",
  });

  if (params.searchTerm) query.set("searchTerm", params.searchTerm);
  if (params.status) query.set("status", params.status);
  if (params.adType) query.set("adType", params.adType);

  const response = await apiGet<GenericResponse<PagedResult<ContentResponseDto>>>(
    `/api/content?${query.toString()}`,
  );

  return response.data;
}

export async function fetchContent(
  contentId: string,
  profileId: string,
): Promise<ContentResponseDto> {
  const response = await apiGet<GenericResponse<ContentResponseDto>>(
    `/api/content/${contentId}?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export async function createContent(
  payload: CreateContentPayload,
): Promise<ContentResponseDto> {
  const response = await apiPost<GenericResponse<ContentResponseDto>>(
    "/api/content",
    payload,
  );

  return response.data;
}

export async function updateContent(
  contentId: string,
  payload: UpdateContentPayload,
): Promise<ContentResponseDto> {
  const response = await apiPut<GenericResponse<ContentResponseDto>>(
    `/api/content/${contentId}`,
    payload,
  );

  return response.data;
}

export async function deleteContent(
  contentId: string,
  profileId: string,
): Promise<void> {
  await apiDelete<GenericResponse<unknown>>(
    `/api/content/${contentId}?profileId=${encodeURIComponent(profileId)}`,
  );
}

export async function publishContent({
  contentId,
  integrationId,
  profileId,
}: {
  contentId: string;
  integrationId: string;
  profileId: string;
}): Promise<unknown> {
  const response = await apiPost<GenericResponse<unknown>>(
    `/api/content/${contentId}/publish/${integrationId}?profileId=${encodeURIComponent(profileId)}`,
    {},
  );

  return response.data;
}

export async function fetchBrandSocialIntegrations(
  brandId: string,
  profileId: string,
): Promise<SocialIntegrationDto[]> {
  const response = await apiGet<GenericResponse<SocialIntegrationDto[]>>(
    `/api/social/integrations/brand/${brandId}?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export async function uploadContentMedia(file: File): Promise<UploadFileResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiPost<GenericResponse<UploadFileResponse>, FormData>(
    "/api/storage/ContentMedia/upload",
    formData,
  );

  return response.data;
}

export function parseImageUrls(value?: string | null): string[] {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
  } catch {
    return [value];
  }

  return [value];
}

export function stripText(value: string): string {
  return value.replace(/<[^>]*>/g, "").trim();
}
