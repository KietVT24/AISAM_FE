"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  createContent,
  deleteContent,
  fetchBrandSocialIntegrations,
  fetchContent,
  fetchContents,
  publishContent,
  updateContent,
  uploadContentMedia,
} from "@/services/content/content-service";
import type { CreateContentPayload, UpdateContentPayload } from "@/types";

export const contentQueryKeys = {
  lists: ["contents"] as const,
  list: (
    profileId?: string | null,
    brandId?: string | null,
    searchTerm = "",
    status = "",
    adType = "",
  ) => ["contents", "list", profileId, brandId, searchTerm, status, adType] as const,
  detail: (contentId?: string, profileId?: string | null) =>
    ["contents", "detail", contentId, profileId] as const,
  integrations: (brandId?: string | null, profileId?: string | null) =>
    ["contents", "integrations", brandId, profileId] as const,
};

export function useContents({
  profileId,
  brandId,
  searchTerm = "",
  status = "",
  adType = "",
}: {
  profileId?: string | null;
  brandId?: string | null;
  searchTerm?: string;
  status?: string;
  adType?: string;
}) {
  return useQuery({
    queryKey: contentQueryKeys.list(profileId, brandId, searchTerm, status, adType),
    queryFn: () =>
      fetchContents({
        profileId: profileId ?? "",
        brandId: brandId ?? "",
        searchTerm,
        status,
        adType,
      }),
    enabled: Boolean(profileId && brandId),
    staleTime: 1000 * 60,
  });
}

export function useContent(contentId?: string, profileId?: string | null) {
  return useQuery({
    queryKey: contentQueryKeys.detail(contentId, profileId),
    queryFn: () => fetchContent(contentId ?? "", profileId ?? ""),
    enabled: Boolean(contentId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useBrandSocialIntegrations(
  brandId?: string | null,
  profileId?: string | null,
) {
  return useQuery({
    queryKey: contentQueryKeys.integrations(brandId, profileId),
    queryFn: () => fetchBrandSocialIntegrations(brandId ?? "", profileId ?? ""),
    enabled: Boolean(brandId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useCreateContent() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      payload,
      imageFiles,
    }: {
      payload: CreateContentPayload;
      imageFiles?: File[];
    }) => {
      const uploaded = imageFiles?.length
        ? await Promise.all(imageFiles.map(uploadContentMedia))
        : [];
      const imageUrls = uploaded.map((item) => item.url);

      return createContent({
        ...payload,
        imageUrl: imageUrls.length ? JSON.stringify(imageUrls) : payload.imageUrl,
      });
    },
    onSuccess: (content) => {
      queryClient.invalidateQueries({ queryKey: contentQueryKeys.lists });
      router.push(`/content/${content.id}`);
    },
  });
}

export function useUpdateContent(contentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      payload,
      imageFiles,
      existingImageUrls = [],
    }: {
      payload: UpdateContentPayload;
      imageFiles?: File[];
      existingImageUrls?: string[];
    }) => {
      const uploaded = imageFiles?.length
        ? await Promise.all(imageFiles.map(uploadContentMedia))
        : [];
      const imageUrls = [...existingImageUrls, ...uploaded.map((item) => item.url)];

      return updateContent(contentId, {
        ...payload,
        imageUrl: imageUrls.length ? JSON.stringify(imageUrls) : payload.imageUrl,
      });
    },
    onSuccess: (content) => {
      queryClient.invalidateQueries({ queryKey: contentQueryKeys.lists });
      queryClient.setQueryData(
        contentQueryKeys.detail(content.id, content.profileId),
        content,
      );
    },
  });
}

export function usePublishContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: publishContent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contentQueryKeys.lists });
    },
  });
}

export function useDeleteContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ contentId, profileId }: { contentId: string; profileId: string }) =>
      deleteContent(contentId, profileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contentQueryKeys.lists });
    },
  });
}
