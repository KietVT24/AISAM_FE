import {
  callBackend,
  clearAuthCookies,
  getAccessTokenOrRefresh,
  jsonError,
  jsonSuccess,
  unauthorizedResponse,
} from "@/lib/auth/server";

export async function POST() {
  try {
    const { accessToken } = await getAccessTokenOrRefresh();

    if (!accessToken) {
      return unauthorizedResponse();
    }

    const backendResponse = await callBackend<null>("/auth/logout-all", {
      method: "POST",
      accessToken,
      body: {},
    });
    const response = jsonSuccess(null, backendResponse.message);
    clearAuthCookies(response);

    return response;
  } catch (error) {
    const response = jsonError(error);
    clearAuthCookies(response);
    return response;
  }
}
