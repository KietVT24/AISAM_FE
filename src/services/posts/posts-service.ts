import type { GenericResponse, PagedResult, PostListItemDto } from "@/types";
import { apiDelete, apiGet } from "@/service/api";

interface PostListParams {
  profileId: string;
  brandId: string;
  page?: number;
  pageSize?: number;
  status?: string;
}

export async function fetchPostsByBrand(
  params: PostListParams,
): Promise<PagedResult<PostListItemDto>> {
  const query = new URLSearchParams({
    profileId: params.profileId,
    brandId: params.brandId,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? 50),
  });

  if (params.status) query.set("status", params.status);

  const response = await apiGet<GenericResponse<PagedResult<PostListItemDto>>>(
    `/api/posts?${query.toString()}`,
  );

  return response.data;
}

export async function fetchPostsForBrands({
  profileId,
  brandIds,
  status,
  page = 1,
  pageSize = 20,
}: {
  profileId: string;
  brandIds: string[];
  status?: string;
  page?: number;
  pageSize?: number;
}): Promise<PagedResult<PostListItemDto>> {
  if (!brandIds.length) {
    return { data: [], totalCount: 0, page, pageSize };
  }

  const results = await Promise.all(
    brandIds.map((brandId) =>
      fetchPostsByBrand({
        profileId,
        brandId,
        status,
        page: 1,
        pageSize: 100,
      }).catch(() => ({ data: [], totalCount: 0, page: 1, pageSize: 100 })),
    ),
  );
  const merged = results
    .flatMap((result) => result.data)
    .filter((post) => !post.isDeleted)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  const start = (page - 1) * pageSize;

  return {
    data: merged.slice(start, start + pageSize),
    totalCount: merged.length,
    page,
    pageSize,
  };
}

export async function fetchPost(
  postId: string,
  profileId: string,
): Promise<PostListItemDto> {
  const response = await apiGet<GenericResponse<PostListItemDto>>(
    `/api/posts/${postId}?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export async function deletePost(postId: string, profileId: string): Promise<void> {
  await apiDelete<GenericResponse<unknown>>(
    `/api/posts/${postId}?profileId=${encodeURIComponent(profileId)}`,
  );
}

export function hasExternalPost(post: PostListItemDto) {
  return Boolean(post.externalPostId?.trim());
}

export function getPostLink(post: PostListItemDto) {
  if (!hasExternalPost(post)) return null;
  return post.link || `https://www.facebook.com/${post.externalPostId}`;
}
