import { type NextRequest } from "next/server";
import {
  callBackend,
  clearAuthCookies,
  jsonError,
  jsonSuccess,
} from "@/lib/auth/server";
import type { ResetPasswordPayload } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as ResetPasswordPayload;
    const backendResponse = await callBackend<null>("/auth/reset-password", {
      method: "POST",
      body: payload,
    });
    const response = jsonSuccess(null, backendResponse.message);

    clearAuthCookies(response);

    return response;
  } catch (error) {
    return jsonError(error);
  }
}
