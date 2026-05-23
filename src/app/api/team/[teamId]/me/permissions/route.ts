import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";

interface RouteContext {
  params: Promise<{ teamId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { teamId } = await context.params;
    return await proxyBackendGet<string[]>(
      request,
      `/team/${teamId}/me/permissions`,
      { requiresProfile: false },
    );
  } catch (error) {
    return jsonError(error);
  }
}
