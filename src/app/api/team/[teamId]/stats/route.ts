import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { TeamStatsResponse } from "@/types";

interface RouteContext {
  params: Promise<{ teamId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { teamId } = await context.params;
    return await proxyBackendGet<TeamStatsResponse>(
      request,
      `/team/${teamId}/stats`,
    );
  } catch (error) {
    return jsonError(error);
  }
}
