import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { AdSetResponse } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ campaignId: string }> },
) {
  try {
    const { campaignId } = await params;

    return await proxyBackendGet<AdSetResponse[]>(
      request,
      `/ad-sets/campaign/${campaignId}`,
    );
  } catch (error) {
    return jsonError(error);
  }
}
