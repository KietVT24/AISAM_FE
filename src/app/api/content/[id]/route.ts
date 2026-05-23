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
import type { ContentResponseDto, UpdateContentPayload } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    return await proxyBackendGet<ContentResponseDto>(request, `/content/${id}`, {
      requiresProfile: false,
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const payload = (await request.json()) as UpdateContentPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<ContentResponseDto>(`/content/${id}`, {
      method: "PUT",
      accessToken,
      profileId: payload.profileId,
      body: {
        title: payload.title,
        textContent: payload.textContent,
        adType: payload.adType,
        productId: payload.productId,
        imageUrl: payload.imageUrl,
        videoUrl: payload.videoUrl,
        styleDescription: payload.styleDescription,
        contextDescription: payload.contextDescription,
        representativeCharacter: payload.representativeCharacter,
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const profileId = new URL(request.url).searchParams.get("profileId") ?? undefined;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<unknown>(`/content/${id}`, {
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
