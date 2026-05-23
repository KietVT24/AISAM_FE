import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { SessionDto } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<SessionDto[]>(request, "/auth/sessions", {
      requiresProfile: false,
    });
  } catch (error) {
    return jsonError(error);
  }
}
