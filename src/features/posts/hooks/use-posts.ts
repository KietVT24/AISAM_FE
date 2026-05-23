"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deletePost,
  fetchPost,
  fetchPostsForBrands,
} from "@/services/posts/posts-service";

export const postQueryKeys = {
  lists: ["posts"] as const,
  list: (
    profileId?: string | null,
    brandIds: string[] = [],
    status = "",
    page = 1,
    pageSize = 20,
  ) => ["posts", "list", profileId, brandIds.join(","), status, page, pageSize] as const,
  detail: (postId?: string | null, profileId?: string | null) =>
    ["posts", "detail", postId, profileId] as const,
};

export function usePublishedPosts({
  profileId,
  brandIds,
  status = "",
  page = 1,
  pageSize = 20,
}: {
  profileId?: string | null;
  brandIds: string[];
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: postQueryKeys.list(profileId, brandIds, status, page, pageSize),
    queryFn: () =>
      fetchPostsForBrands({
        profileId: profileId ?? "",
        brandIds,
        status: status || undefined,
        page,
        pageSize,
      }),
    enabled: Boolean(profileId && brandIds.length),
    staleTime: 1000 * 60,
  });
}

export function usePost(postId?: string | null, profileId?: string | null) {
  return useQuery({
    queryKey: postQueryKeys.detail(postId, profileId),
    queryFn: () => fetchPost(postId ?? "", profileId ?? ""),
    enabled: Boolean(postId && profileId),
    staleTime: 1000 * 60,
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, profileId }: { postId: string; profileId: string }) =>
      deletePost(postId, profileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postQueryKeys.lists });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
