import { type NextRequest } from "next/server";
import { callBackend, jsonError, jsonSuccess } from "@/lib/auth/server";
import type { ForgotPasswordPayload } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as ForgotPasswordPayload;
    const backendResponse = await callBackend<null>("/auth/forgot-password", {
      method: "POST",
      body: payload,
    });

    return jsonSuccess(null, backendResponse.message);
  } catch (error) {
    return jsonError(error);
  }
}
