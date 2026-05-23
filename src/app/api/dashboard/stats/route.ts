import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { DashboardStatsResponse } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<DashboardStatsResponse>(
      request,
      "/dashboard/stats",
    );
  } catch (error) {
    return jsonError(error);
  }
}
