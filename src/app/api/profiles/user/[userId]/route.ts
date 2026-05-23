import { type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { ProfileResponseDto } from "@/types";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  try {
    const { userId } = await context.params;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const requestUrl = new URL(request.url);
    const queryString = requestUrl.searchParams.toString();
    const backendResponse = await callBackend<ProfileResponseDto[]>(
      `/profiles/user/${userId}${queryString ? `?${queryString}` : ""}`,
      {
        method: "GET",
        accessToken,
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

interface RouteContext {
  params: Promise<{ userId: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { userId } = await context.params;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const formData = await request.formData();
    const backendResponse = await callBackend<ProfileResponseDto>(
      `/profiles/user/${userId}`,
      {
        method: "POST",
        accessToken,
        formData,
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
