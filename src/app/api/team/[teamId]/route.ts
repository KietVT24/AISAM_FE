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
import type { TeamResponse, UpdateTeamPayload } from "@/types";

interface RouteContext {
  params: Promise<{ teamId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { teamId } = await context.params;
    return await proxyBackendGet<TeamResponse>(request, `/team/${teamId}`, {
      requiresProfile: false,
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { teamId } = await context.params;
    const payload = (await request.json()) as UpdateTeamPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<TeamResponse>(`/team/${teamId}`, {
      method: "PUT",
      accessToken,
      profileId: payload.profileId,
      body: {
        Name: payload.Name,
        Description: payload.Description,
        Status: payload.Status,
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

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { teamId } = await context.params;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<unknown>(`/team/${teamId}`, {
      method: "DELETE",
      accessToken,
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
