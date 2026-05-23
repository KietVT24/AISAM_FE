import { type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { PayOSCheckoutResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as {
      profileId: string;
      amount: number;
      currency: "VND";
      subscriptionPlanId: 1 | 2;
      description?: string;
    };
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const { profileId, ...backendPayload } = payload;
    const backendResponse = await callBackend<PayOSCheckoutResponse>(
      "/payment/create-checkout-link",
      {
        method: "POST",
        accessToken,
        profileId,
        body: backendPayload,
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
