import { type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { SubscriptionResponseDto } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const profileId = new URL(request.url).searchParams.get("profileId");

    if (!profileId) {
      return jsonSuccess(null, "Missing active profile context", 400);
    }

    const backendResponse = await callBackend<SubscriptionResponseDto>(
      "/payment/subscription/active",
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

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as {
      profileId: string;
      plan: 0;
      isRecurring: boolean;
    };
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<SubscriptionResponseDto>(
      "/payment/subscription",
      {
        method: "POST",
        accessToken,
        body: payload,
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
