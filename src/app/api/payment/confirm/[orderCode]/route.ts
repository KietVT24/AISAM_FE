import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { PaymentResponseDto } from "@/types";

interface RouteContext {
  params: Promise<{ orderCode: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { orderCode } = await context.params;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<PaymentResponseDto>(
      `/payment/confirm/${orderCode}`,
      {
        method: "POST",
        accessToken,
        body: {},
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
