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
import type { BrandResponseDto, UpdateBrandPayload } from "@/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    return await proxyBackendGet<BrandResponseDto>(request, `/brands/${id}`, {
      requiresProfile: false,
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const payload = (await request.json()) as UpdateBrandPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<BrandResponseDto>(`/brands/${id}`, {
      method: "PUT",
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

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const profileId = new URL(request.url).searchParams.get("profileId") ?? undefined;
    const backendResponse = await callBackend<unknown>(`/brands/${id}`, {
      method: "DELETE",
      accessToken,
      profileId,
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
