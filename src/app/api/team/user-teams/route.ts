import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { TeamResponse } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<TeamResponse[]>(request, "/team/user-teams", {
      requiresProfile: false,
    });
  } catch (error) {
    return jsonError(error);
  }
}
