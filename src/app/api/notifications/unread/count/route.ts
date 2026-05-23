import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<number>(
      request,
      "/notifications/unread/count",
    );
  } catch (error) {
    return jsonError(error);
  }
}
