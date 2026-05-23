import { type NextRequest } from "next/server";
import {
  callBackend,
  jsonError,
  jsonSuccess,
  setAuthCookies,
} from "@/lib/auth/server";
import type { RegisterPayload, TokenResponse } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as RegisterPayload;
    const backendResponse = await callBackend<TokenResponse>("/auth/register", {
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
