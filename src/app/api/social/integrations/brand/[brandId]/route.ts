import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { SocialIntegrationDto } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ brandId: string }> },
) {
  try {
    const { brandId } = await params;
    return await proxyBackendGet<SocialIntegrationDto[]>(
      request,
      `/social/integrations/brand/${brandId}`,
    );
  } catch (error) {
    return jsonError(error);
  }
}
