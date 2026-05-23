import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { NextRequest } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; integrationId: string }> },
) {
  try {
    const { id, integrationId } = await params;
    const profileId = new URL(request.url).searchParams.get("profileId") ?? undefined;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<unknown>(
      `/content/${id}/publish/${integrationId}`,
      {
        method: "POST",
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
