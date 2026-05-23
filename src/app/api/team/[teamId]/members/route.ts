import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { TeamMemberResponseDto } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ teamId: string }> },
) {
  try {
    const { teamId } = await params;
    return await proxyBackendGet<TeamMemberResponseDto[]>(
      request,
      `/team/${teamId}/members`,
    );
  } catch (error) {
    return jsonError(error);
  }
}
