import { NextResponse } from "next/server";
import {
  callBackend,
  clearAuthCookies,
  jsonError,
  jsonSuccess,
  readAuthCookies,
} from "@/lib/auth/server";

export async function POST() {
  try {
    const { accessToken, refreshToken } = await readAuthCookies();

    if (accessToken) {
      await callBackend<null>("/auth/logout", {
        method: "POST",
        accessToken,
        body: { refreshToken },
      });
    }

    const response = jsonSuccess(null, "Logout successful");
    clearAuthCookies(response);

    return response;
  } catch (error) {
    const response = jsonError(error);
    clearAuthCookies(response);

    return response;
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  clearAuthCookies(response);

  return response;
}
