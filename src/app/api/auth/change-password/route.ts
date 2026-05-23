import { type NextRequest } from "next/server";
import {
  callBackend,
  clearAuthCookies,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { ChangePasswordPayload } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as ChangePasswordPayload;
    const { accessToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<null>("/auth/change-password", {
      method: "POST",
      accessToken,
      body: payload,
    });
    const response = jsonSuccess(null, backendResponse.message);
    clearAuthCookies(response);

    return response;
  } catch (error) {
    return jsonError(error);
  }
}
