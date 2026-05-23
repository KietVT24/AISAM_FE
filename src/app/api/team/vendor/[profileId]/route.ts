import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { TeamResponse } from "@/types";

interface RouteContext {
  params: Promise<{ profileId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { profileId } = await context.params;
    return await proxyBackendGet<TeamResponse[]>(
      request,
      `/team/vendor/${profileId}`,
    );
  } catch (error) {
    return jsonError(error);
  }
}
