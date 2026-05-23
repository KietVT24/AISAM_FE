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
import type { AdResponse, CreateAdPayload, PagedResult } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PagedResult<AdResponse>>(request, "/ads");
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateAdPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<AdResponse>("/ads", {
      method: "POST",
      accessToken,
      profileId: payload.profileId,
      body: {
        adSetId: payload.adSetId,
        creativeId: payload.creativeId,
        status: payload.status,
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
