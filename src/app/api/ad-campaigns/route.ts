import { type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  proxyBackendGet,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type {
  AdCampaignResponse,
  CreateAdCampaignPayload,
  PagedResult,
} from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PagedResult<AdCampaignResponse>>(
      request,
      "/ad-campaigns",
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateAdCampaignPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<AdCampaignResponse>("/ad-campaigns", {
      method: "POST",
      accessToken,
      profileId: payload.profileId,
      body: {
        brandId: payload.brandId,
        adAccountId: payload.adAccountId,
        name: payload.name,
        objective: payload.objective,
        budget: payload.budget,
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
