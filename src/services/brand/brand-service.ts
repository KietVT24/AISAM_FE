import type {
  BrandResponseDto,
  ContentResponseDto,
  CreateBrandPayload,
  GenericResponse,
  PagedResult,
  UpdateBrandPayload,
  UploadFileResponse,
} from "@/types";
import { apiDelete, apiGet, apiPost, apiPut } from "@/service/api";

interface BrandListParams {
  profileId: string;
  page?: number;
  pageSize?: number;
  searchTerm?: string;
  sortBy?: "name" | "createdAt";
  sortDescending?: boolean;
}

export async function fetchBrands(
  params: BrandListParams,
): Promise<PagedResult<BrandResponseDto>> {
  const query = new URLSearchParams({
    profileId: params.profileId,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? 12),
    sortDescending: String(params.sortDescending ?? true),
  });

  if (params.searchTerm) query.set("searchTerm", params.searchTerm);
  if (params.sortBy) query.set("sortBy", params.sortBy);

  const response = await apiGet<GenericResponse<PagedResult<BrandResponseDto>>>(
    `/api/brands?${query.toString()}`,
  );

  return response.data;
}

export async function fetchBrand(
  brandId: string,
  profileId: string,
): Promise<BrandResponseDto> {
  const response = await apiGet<GenericResponse<BrandResponseDto>>(
    `/api/brands/${brandId}?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export async function fetchBrandContents(
  brandId: string,
  profileId: string,
): Promise<PagedResult<ContentResponseDto>> {
  const query = new URLSearchParams({
    profileId,
    brandId,
    page: "1",
    pageSize: "6",
    sortDescending: "true",
  });

  const response = await apiGet<GenericResponse<PagedResult<ContentResponseDto>>>(
    `/api/content?${query.toString()}`,
  );

  return response.data;
}

export async function createBrand(
  payload: CreateBrandPayload,
): Promise<BrandResponseDto> {
  const response = await apiPost<GenericResponse<BrandResponseDto>>(
    "/api/brands",
    normalizeBrandPayload(payload),
  );

  return response.data;
}

export async function updateBrand(
  brandId: string,
  payload: UpdateBrandPayload,
): Promise<BrandResponseDto> {
  const response = await apiPut<GenericResponse<BrandResponseDto>>(
    `/api/brands/${brandId}`,
    normalizeBrandPayload(payload),
  );

  return response.data;
}

export async function deleteBrand(
  brandId: string,
  profileId: string,
): Promise<void> {
  await apiDelete<GenericResponse<unknown>>(
    `/api/brands/${brandId}?profileId=${encodeURIComponent(profileId)}`,
  );
}

export async function uploadBrandLogo(file: File): Promise<UploadFileResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiPost<GenericResponse<UploadFileResponse>, FormData>(
    "/api/storage/BrandAssets/upload",
    formData,
  );

  return response.data;
}

function normalizeBrandPayload<T extends CreateBrandPayload | UpdateBrandPayload>(
  payload: T,
): T {
  const metadataLines = [
    payload.websiteUrl ? `Website URL: ${payload.websiteUrl}` : null,
    payload.industry ? `Industry: ${payload.industry}` : null,
  ].filter(Boolean);

  if (!metadataLines.length) {
    return payload;
  }

  const existingUsp = payload.usp?.trim();
  const metadataBlock = ["Brand metadata", ...metadataLines].join("\n");

  return {
    ...payload,
    usp: existingUsp ? `${existingUsp}\n\n${metadataBlock}` : metadataBlock,
  };
}
