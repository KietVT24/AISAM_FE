import { type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { AdCreativeResponse, CreateAdCreativeFromContentPayload } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateAdCreativeFromContentPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<AdCreativeResponse>(
      "/ad-creatives/from-content",
      {
        method: "POST",
        accessToken,
        profileId: payload.profileId,
        body: {
          contentId: payload.contentId,
          adAccountId: payload.adAccountId,
          callToAction: payload.callToAction,
          linkUrl: payload.linkUrl,
          adName: payload.adName,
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
