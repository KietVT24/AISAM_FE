import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { ContentCalendarResponseDto } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<ContentCalendarResponseDto[]>(
      request,
      "/content-calendar/upcoming",
    );
  } catch (error) {
    return jsonError(error);
  }
}
