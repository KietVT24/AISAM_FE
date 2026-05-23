import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { ApprovalResponseDto, PagedResult } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PagedResult<ApprovalResponseDto>>(
      request,
      "/approvals/pending",
      { requiresProfile: false },
    );
  } catch (error) {
    return jsonError(error);
  }
}
