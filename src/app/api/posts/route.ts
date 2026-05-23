import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { PagedResult, PostListItemDto } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PagedResult<PostListItemDto>>(
      request,
      "/posts",
    );
  } catch (error) {
    return jsonError(error);
  }
}
