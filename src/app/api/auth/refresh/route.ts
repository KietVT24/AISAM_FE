import {
  clearAuthCookies,
  jsonError,
  jsonSuccess,
  refreshTokens,
  setAuthCookies,
} from "@/lib/auth/server";

export async function POST() {
  try {
    const token = await refreshTokens();

    if (!token) {
      const response = jsonSuccess(null, "No active session", 401);
      clearAuthCookies(response);
      return response;
    }

    const response = jsonSuccess(token.user, "Token refreshed successfully");
    setAuthCookies(response, token);

    return response;
  } catch (error) {
    return jsonError(error);
  }
}
