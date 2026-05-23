import { type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { AdSetResponse, CreateAdSetPayload } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateAdSetPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<AdSetResponse>("/ad-sets", {
      method: "POST",
      accessToken,
      profileId: payload.profileId,
      body: {
        campaignId: payload.campaignId,
        name: payload.name,
        targeting: payload.targeting,
        dailyBudget: payload.dailyBudget,
        startDate: payload.startDate,
        endDate: payload.endDate,
      },
    });
    const response = jsonSuccess(backendResponse.data, backendResponse.message);

    if (refreshedToken) {
      setAuthCookies(response, refreshedToken);
    }

    return response;
  } catch (error) {
    return jsonError(error);
  }
}
