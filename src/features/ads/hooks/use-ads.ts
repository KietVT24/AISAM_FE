"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAd,
  createAdCampaign,
  createAdCreativeFromContent,
  createAdSet,
  deleteAd,
  deleteAdCampaign,
  deleteAdSet,
  fetchAdAccounts,
  fetchAdCampaigns,
  fetchAds,
  fetchAdSetsByCampaign,
  pullAdReports,
} from "@/services/ads/ads-service";
import type {
  CreateAdCampaignPayload,
  CreateAdCreativeFromContentPayload,
  CreateAdPayload,
  CreateAdSetPayload,
} from "@/types";

export const adsQueryKeys = {
  campaigns: (
    profileId?: string | null,
    brandId?: string | null,
    page = 1,
    pageSize = 20,
  ) => ["ads", "campaigns", profileId, brandId, page, pageSize] as const,
  ads: (
    profileId?: string | null,
    brandId?: string | null,
    campaignId?: string | null,
  ) => ["ads", "list", profileId, brandId, campaignId] as const,
  adSets: (profileId?: string | null, campaignId?: string | null) =>
    ["ads", "ad-sets", profileId, campaignId] as const,
  adAccounts: (profileId?: string | null, socialAccountId?: string | null) =>
    ["ads", "ad-accounts", profileId, socialAccountId] as const,
};

export function useAdCampaigns({
  profileId,
  brandId,
  page = 1,
  pageSize = 20,
}: {
  profileId?: string | null;
  brandId?: string | null;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: adsQueryKeys.campaigns(profileId, brandId, page, pageSize),
    queryFn: () =>
      fetchAdCampaigns({
        profileId: profileId ?? "",
        brandId: brandId ?? undefined,
        page,
        pageSize,
      }),
    enabled: Boolean(profileId),
    staleTime: 1000 * 60,
  });
}

export function useAds({
  profileId,
  brandId,
  campaignId,
}: {
  profileId?: string | null;
  brandId?: string | null;
  campaignId?: string | null;
}) {
  return useQuery({
    queryKey: adsQueryKeys.ads(profileId, brandId, campaignId),
    queryFn: () =>
      fetchAds({
        profileId: profileId ?? "",
        brandId: brandId ?? undefined,
        campaignId: campaignId ?? undefined,
        pageSize: 50,
      }),
    enabled: Boolean(profileId && (brandId || campaignId)),
    staleTime: 1000 * 60,
  });
}

export function useAdSetsByCampaign(
  campaignId?: string | null,
  profileId?: string | null,
) {
  return useQuery({
    queryKey: adsQueryKeys.adSets(profileId, campaignId),
    queryFn: () => fetchAdSetsByCampaign(campaignId ?? "", profileId ?? ""),
    enabled: Boolean(campaignId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useAdAccounts(
  socialAccountId?: string | null,
  profileId?: string | null,
) {
  return useQuery({
    queryKey: adsQueryKeys.adAccounts(profileId, socialAccountId),
    queryFn: () => fetchAdAccounts(socialAccountId ?? "", profileId ?? ""),
    enabled: Boolean(socialAccountId && profileId),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateAdChain() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      campaign,
      adSet,
      creative,
      ad,
    }: {
      campaign: CreateAdCampaignPayload;
      adSet: Omit<CreateAdSetPayload, "profileId" | "campaignId">;
      creative: Omit<CreateAdCreativeFromContentPayload, "profileId" | "adAccountId">;
      ad: Omit<CreateAdPayload, "profileId" | "adSetId" | "creativeId">;
    }) => {
      let createdCampaignId: string | null = null;
      let createdAdSetId: string | null = null;
      let createdAdId: string | null = null;

      try {
        const createdCampaign = await createAdCampaign(campaign);
        createdCampaignId = createdCampaign.id;

        const createdAdSet = await createAdSet({
          ...adSet,
          profileId: campaign.profileId,
          campaignId: createdCampaign.id,
        });
        createdAdSetId = createdAdSet.id;

        const createdCreative = await createAdCreativeFromContent({
          ...creative,
          profileId: campaign.profileId,
          adAccountId: campaign.adAccountId,
        });

        const createdAd = await createAd({
          ...ad,
          profileId: campaign.profileId,
          adSetId: createdAdSet.id,
          creativeId: createdCreative.id,
        });
        createdAdId = createdAd.id;

        return {
          campaign: createdCampaign,
          adSet: createdAdSet,
          creative: createdCreative,
          ad: createdAd,
        };
      } catch (error) {
        if (createdAdId) {
          await deleteAd(createdAdId, campaign.profileId).catch(() => undefined);
        }
        if (createdAdSetId) {
          await deleteAdSet(createdAdSetId, campaign.profileId).catch(() => undefined);
        }
        if (createdCampaignId) {
          await deleteAdCampaign(createdCampaignId, campaign.profileId).catch(
            () => undefined,
          );
        }
        throw error;
      }
    },
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ["ads"] });
      queryClient.invalidateQueries({
        queryKey: ["dashboard", "overview", variables.campaign.profileId],
      });
    },
  });
}

export function usePullAdReports(profileId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (adId: string) => pullAdReports(adId, profileId ?? ""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ads"] });
    },
  });
}
