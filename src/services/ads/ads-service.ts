import type {
  AdAccountDto,
  AdCampaignResponse,
  AdCreativeResponse,
  AdPerformanceResponse,
  AdResponse,
  AdSetResponse,
  CreateAdCampaignPayload,
  CreateAdCreativeFromContentPayload,
  CreateAdPayload,
  CreateAdSetPayload,
  GenericResponse,
  PagedResult,
} from "@/types";
import { apiDelete, apiGet, apiPost } from "@/service/api";

interface CampaignListParams {
  profileId: string;
  brandId?: string;
  page?: number;
  pageSize?: number;
}

interface AdListParams {
  profileId: string;
  brandId?: string;
  campaignId?: string;
  page?: number;
  pageSize?: number;
}

export async function fetchAdCampaigns(
  params: CampaignListParams,
): Promise<PagedResult<AdCampaignResponse>> {
  const query = new URLSearchParams({
    profileId: params.profileId,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? 20),
  });

  if (params.brandId) query.set("brandId", params.brandId);

  const response = await apiGet<GenericResponse<PagedResult<AdCampaignResponse>>>(
    `/api/ad-campaigns?${query.toString()}`,
  );

  return response.data;
}

export async function createAdCampaign(
  payload: CreateAdCampaignPayload,
): Promise<AdCampaignResponse> {
  const response = await apiPost<GenericResponse<AdCampaignResponse>>(
    "/api/ad-campaigns",
    payload,
  );

  return response.data;
}

export async function deleteAdCampaign(
  campaignId: string,
  profileId: string,
): Promise<void> {
  await apiDelete<GenericResponse<unknown>>(
    `/api/ad-campaigns/${campaignId}?profileId=${encodeURIComponent(profileId)}`,
  );
}

export async function createAdSet(payload: CreateAdSetPayload): Promise<AdSetResponse> {
  const response = await apiPost<GenericResponse<AdSetResponse>>(
    "/api/ad-sets",
    payload,
  );

  return response.data;
}

export async function deleteAdSet(adSetId: string, profileId: string): Promise<void> {
  await apiDelete<GenericResponse<unknown>>(
    `/api/ad-sets/${adSetId}?profileId=${encodeURIComponent(profileId)}`,
  );
}

export async function fetchAdSetsByCampaign(
  campaignId: string,
  profileId: string,
): Promise<AdSetResponse[]> {
  const response = await apiGet<GenericResponse<AdSetResponse[]>>(
    `/api/ad-sets/campaign/${campaignId}?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export async function createAdCreativeFromContent(
  payload: CreateAdCreativeFromContentPayload,
): Promise<AdCreativeResponse> {
  const response = await apiPost<GenericResponse<AdCreativeResponse>>(
    "/api/ad-creatives/from-content",
    payload,
  );

  return response.data;
}

export async function createAd(payload: CreateAdPayload): Promise<AdResponse> {
  const response = await apiPost<GenericResponse<AdResponse>>("/api/ads", payload);

  return response.data;
}

export async function deleteAd(adId: string, profileId: string): Promise<void> {
  await apiDelete<GenericResponse<unknown>>(
    `/api/ads/${adId}?profileId=${encodeURIComponent(profileId)}`,
  );
}

export async function fetchAds(params: AdListParams): Promise<PagedResult<AdResponse>> {
  const query = new URLSearchParams({
    profileId: params.profileId,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? 20),
  });

  if (params.brandId) query.set("brandId", params.brandId);
  if (params.campaignId) query.set("campaignId", params.campaignId);

  const response = await apiGet<GenericResponse<PagedResult<AdResponse>>>(
    `/api/ads?${query.toString()}`,
  );

  return response.data;
}

export async function pullAdReports(
  adId: string,
  profileId: string,
): Promise<AdPerformanceResponse> {
  const response = await apiPost<GenericResponse<AdPerformanceResponse>>(
    `/api/ads/${adId}/pull-reports?profileId=${encodeURIComponent(profileId)}`,
    {},
  );

  return response.data;
}

export async function fetchAdAccounts(
  socialAccountId: string,
  profileId: string,
): Promise<AdAccountDto[]> {
  const response = await apiGet<GenericResponse<AdAccountDto[]>>(
    `/api/social/accounts/${socialAccountId}/ad-accounts?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export function getCampaignMetrics(campaign: AdCampaignResponse) {
  return {
    impressions: campaign.metrics?.totalImpressions ?? campaign.totalImpressions ?? 0,
    clicks: campaign.metrics?.totalClicks ?? campaign.totalClicks ?? 0,
    spend: campaign.metrics?.totalSpend ?? campaign.totalSpend ?? 0,
    ctr: campaign.metrics?.ctr ?? campaign.ctr ?? 0,
    activeAds: campaign.metrics?.activeAds ?? campaign.activeAds ?? 0,
    pausedAds: campaign.metrics?.pausedAds ?? campaign.pausedAds ?? 0,
  };
}
