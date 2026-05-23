import { NextResponse, type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { LinkSocialTargetsPayload, SocialAccountDto } from "@/types";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ socialAccountId: string }> },
) {
  try {
    const { socialAccountId } = await params;
    const payload = (await request.json()) as LinkSocialTargetsPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    if (!payload.profileId || !payload.brandId || !payload.providerTargetIds?.length) {
      return NextResponse.json(
        { success: false, message: "Missing target linking context" },
        { status: 400 },
      );
    }

    const backendResponse = await callBackend<SocialAccountDto>(
      `/social/accounts/${socialAccountId}/link-targets`,
      {
        method: "POST",
        accessToken,
        profileId: payload.profileId,
        body: {
          provider: payload.provider,
          providerTargetIds: payload.providerTargetIds,
          brandId: payload.brandId,
        },
      },
    );
    const response = jsonSuccess(backendResponse.data, backendResponse.message);

    if (refreshedToken) {
      setAuthCookies(response, refreshedToken);
    }

    return response;
  } catch (error) {
    return jsonError(error);
  }
}
