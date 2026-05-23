import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { AdAccountDto } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ socialAccountId: string }> },
) {
  try {
    const { socialAccountId } = await params;

    return await proxyBackendGet<AdAccountDto[]>(
      request,
      `/social/accounts/${socialAccountId}/ad-accounts`,
    );
  } catch (error) {
    return jsonError(error);
  }
}
