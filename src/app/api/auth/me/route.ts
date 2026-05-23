import {
  callBackend,
  clearAuthCookies,
  jsonError,
  jsonSuccess,
  readAuthCookies,
  refreshTokens,
  setAuthCookies,
} from "@/lib/auth/server";
import type { User } from "@/types";

export async function GET() {
  try {
    let { accessToken } = await readAuthCookies();
    let refreshedToken = null;

    if (!accessToken) {
      refreshedToken = await refreshTokens();
      accessToken = refreshedToken?.accessToken;
    }

    if (!accessToken) {
      const response = jsonSuccess(null, "No active session", 401);
      clearAuthCookies(response);
      return response;
    }

    try {
      const backendResponse = await callBackend<User>("/auth/me", {
        accessToken,
      });
      const response = jsonSuccess(backendResponse.data, backendResponse.message);

      if (refreshedToken) {
        setAuthCookies(response, refreshedToken);
      }

      return response;
    } catch {
      const token = await refreshTokens();

      if (!token) {
        const response = jsonSuccess(null, "No active session", 401);
        clearAuthCookies(response);
        return response;
      }

      const backendResponse = await callBackend<User>("/auth/me", {
        accessToken: token.accessToken,
      });
      const response = jsonSuccess(backendResponse.data, backendResponse.message);
      setAuthCookies(response, token);

      return response;
    }
  } catch (error) {
    return jsonError(error);
  }
}
