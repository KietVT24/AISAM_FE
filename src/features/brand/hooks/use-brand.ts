"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  createBrand,
  deleteBrand,
  fetchBrand,
  fetchBrandContents,
  fetchBrands,
  updateBrand,
  uploadBrandLogo,
} from "@/services/brand/brand-service";
import type { CreateBrandPayload, UpdateBrandPayload } from "@/types";

export const brandQueryKeys = {
  lists: ["brands"] as const,
  list: (profileId?: string | null, searchTerm = "") =>
    ["brands", "list", profileId, searchTerm] as const,
  detail: (brandId?: string, profileId?: string | null) =>
    ["brands", "detail", brandId, profileId] as const,
  contents: (brandId?: string, profileId?: string | null) =>
    ["brands", "contents", brandId, profileId] as const,
};

export function useBrands(profileId?: string | null, searchTerm = "") {
  return useQuery({
    queryKey: brandQueryKeys.list(profileId, searchTerm),
    queryFn: () =>
      fetchBrands({
        profileId: profileId ?? "",
        searchTerm,
        page: 1,
        pageSize: 12,
        sortBy: "createdAt",
        sortDescending: true,
      }),
    enabled: Boolean(profileId),
    staleTime: 1000 * 60,
  });
}

export function useBrand(brandId?: string, profileId?: string | null) {
  return useQuery({
    queryKey: brandQueryKeys.detail(brandId, profileId),
    queryFn: () => fetchBrand(brandId ?? "", profileId ?? ""),
    enabled: Boolean(brandId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useBrandContents(brandId?: string, profileId?: string | null) {
  return useQuery({
    queryKey: brandQueryKeys.contents(brandId, profileId),
    queryFn: () => fetchBrandContents(brandId ?? "", profileId ?? ""),
    enabled: Boolean(brandId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useCreateBrand() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      logoFile,
      payload,
    }: {
      logoFile?: File | null;
      payload: CreateBrandPayload;
    }) => {
      const logo = logoFile ? await uploadBrandLogo(logoFile) : null;
      return createBrand({
        ...payload,
        logoUrl: logo?.url ?? payload.logoUrl,
      });
    },
    onSuccess: (brand) => {
      queryClient.invalidateQueries({ queryKey: brandQueryKeys.lists });
      router.push(`/brands/${brand.id}`);
    },
  });
}

export function useUpdateBrand(brandId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      logoFile,
      payload,
    }: {
      logoFile?: File | null;
      payload: UpdateBrandPayload;
    }) => {
      const logo = logoFile ? await uploadBrandLogo(logoFile) : null;
      return updateBrand(brandId, {
        ...payload,
        logoUrl: logo?.url ?? payload.logoUrl,
      });
    },
    onSuccess: (brand) => {
      queryClient.invalidateQueries({ queryKey: brandQueryKeys.lists });
      queryClient.setQueryData(
        brandQueryKeys.detail(brand.id, brand.profileId),
        brand,
      );
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ brandId, profileId }: { brandId: string; profileId: string }) =>
      deleteBrand(brandId, profileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandQueryKeys.lists });
    },
  });
}
