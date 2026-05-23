import { NextResponse, type NextRequest } from "next/server";
import {
  callBackend,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  proxyBackendGet,
  setAuthCookies,
  unauthorizedResponse,
} from "@/lib/auth/server";
import type { BrandResponseDto, CreateBrandPayload, PagedResult } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PagedResult<BrandResponseDto>>(
      request,
      "/brands",
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateBrandPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    if (!payload.profileId) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing active profile context",
          data: null,
        },
        { status: 400 },
      );
    }

    const backendResponse = await callBackend<BrandResponseDto>("/brands", {
      method: "POST",
      accessToken,
      profileId: payload.profileId,
      body: {
        name: payload.name,
        description: payload.description,
        logoUrl: payload.logoUrl,
        slogan: payload.slogan,
        usp: payload.usp,
        targetAudience: payload.targetAudience,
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
