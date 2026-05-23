import { NextResponse, type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { AuthUrlResponse } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> },
) {
  try {
    const { provider } = await params;
    const requestUrl = new URL(request.url);
    const profileId = requestUrl.searchParams.get("profileId") ?? undefined;
    const state = requestUrl.searchParams.get("state");
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    if (!profileId) {
      return NextResponse.json(
        { success: false, message: "Missing active profile context" },
        { status: 400 },
      );
    }

    const query = state ? `?state=${encodeURIComponent(state)}` : "";
    const backendResponse = await callBackend<AuthUrlResponse>(
      `/social-auth/${provider}${query}`,
      {
        method: "GET",
        accessToken,
        profileId,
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
