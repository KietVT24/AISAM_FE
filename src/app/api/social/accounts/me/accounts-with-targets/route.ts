import { type NextRequest } from "next/server";
import { jsonError, proxyBackendGet } from "@/lib/auth/server";
import type { SocialAccountWithTargetsDto } from "@/types";

export async function GET(request: NextRequest) {
  try {
    return await proxyBackendGet<SocialAccountWithTargetsDto[]>(
      request,
      "/social/accounts/me/accounts-with-targets",
    );
  } catch (error) {
    return jsonError(error);
  }
}
