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
import type { ContentResponseDto, CreateContentPayload, PagedResult } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PagedResult<ContentResponseDto>>(
      request,
      "/content",
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as CreateContentPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<ContentResponseDto>("/content", {
      method: "POST",
      accessToken,
      profileId: payload.profileId,
      body: {
        profileId: payload.profileId,
        brandId: payload.brandId,
        productId: payload.productId,
        adType: payload.adType,
        title: payload.title,
        textContent: payload.textContent,
        imageUrl: payload.imageUrl,
        videoUrl: payload.videoUrl,
        styleDescription: payload.styleDescription,
        contextDescription: payload.contextDescription,
        representativeCharacter: payload.representativeCharacter,
        publishImmediately: payload.publishImmediately ?? false,
        integrationId: payload.integrationId,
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
