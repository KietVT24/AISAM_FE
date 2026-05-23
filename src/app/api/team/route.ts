import { type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { CreateTeamPayload, TeamResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateTeamPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<TeamResponse>("/team", {
      method: "POST",
      accessToken,
      profileId: payload.profileId,
      body: {
        Name: payload.Name,
        Description: payload.Description,
        BrandIds: payload.BrandIds,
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
