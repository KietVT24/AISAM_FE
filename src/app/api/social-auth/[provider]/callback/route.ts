import { NextResponse, type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { SocialCallbackResponse } from "@/types";

interface CallbackPayload {
  profileId?: string;
  code?: string;
  state?: string;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> },
) {
  try {
    const { provider } = await params;
    const payload = (await request.json()) as CallbackPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    if (!payload.profileId || !payload.code) {
      return NextResponse.json(
        { success: false, message: "Missing OAuth callback context" },
        { status: 400 },
      );
    }

    const backendResponse = await callBackend<SocialCallbackResponse>(
      `/social-auth/${provider}/callback`,
      {
        method: "POST",
        accessToken,
        profileId: payload.profileId,
        body: {
          code: payload.code,
          state: payload.state,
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
