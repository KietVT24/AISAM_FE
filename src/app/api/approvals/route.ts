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
import type { ApprovalResponseDto, CreateApprovalPayload, PagedResult } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PagedResult<ApprovalResponseDto>>(
      request,
      "/approvals",
      { requiresProfile: false },
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateApprovalPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<ApprovalResponseDto>("/approvals", {
      method: "POST",
      accessToken,
      body: payload,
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
