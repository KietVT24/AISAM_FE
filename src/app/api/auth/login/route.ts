import { type NextRequest } from "next/server";
import {
  callBackend,
  jsonError,
  jsonSuccess,
  setAuthCookies,
} from "@/lib/auth/server";
import type { LoginCredentials, TokenResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as LoginCredentials;
    const backendResponse = await callBackend<TokenResponse>("/auth/login", {
      method: "POST",
      body: payload,
    });
    const response = jsonSuccess(backendResponse.data.user, backendResponse.message);

    setAuthCookies(response, backendResponse.data);

    return response;
  } catch (error) {
    return jsonError(error);
  }
}
