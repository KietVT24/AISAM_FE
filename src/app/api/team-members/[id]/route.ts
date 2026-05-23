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
import type { TeamMemberResponseDto, UpdateTeamMemberPayload } from "@/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    return await proxyBackendGet<TeamMemberResponseDto>(
      request,
      `/team-members/${id}`,
      { requiresProfile: false },
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const payload = (await request.json()) as UpdateTeamMemberPayload;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<TeamMemberResponseDto>(
      `/team-members/${id}`,
      {
        method: "PUT",
        accessToken,
        body: payload,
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

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<unknown>(`/team-members/${id}`, {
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
