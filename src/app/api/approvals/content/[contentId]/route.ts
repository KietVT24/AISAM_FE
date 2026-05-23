import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { ApprovalResponseDto } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ contentId: string }> },
) {
  try {
    const { contentId } = await params;
    return await proxyBackendGet<ApprovalResponseDto[]>(
      request,
      `/approvals/content/${contentId}`,
      { requiresProfile: false },
    );
  } catch (error) {
    return jsonError(error);
  }
}
