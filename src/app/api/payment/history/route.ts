import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { PaymentResponseDto } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<PaymentResponseDto[]>(
      request,
      "/payment/history",
      { requiresProfile: false },
    );
  } catch (error) {
    return jsonError(error);
  }
}
