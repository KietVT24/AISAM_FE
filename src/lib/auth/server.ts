import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import type { GenericResponse, TokenResponse } from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "http://localhost:5283/api";

const ACCESS_TOKEN_COOKIE = "aisam_access_token";
const REFRESH_TOKEN_COOKIE = "aisam_refresh_token";
const TOKEN_EXPIRES_AT_COOKIE = "aisam_token_expires_at";

const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

interface BackendRequestOptions {
  method?: "DELETE" | "GET" | "PATCH" | "POST" | "PUT";
  body?: unknown;
  formData?: FormData;
  accessToken?: string;
  profileId?: string;
}

export async function callBackend<T>(
  path: string,
  options: BackendRequestOptions = {},
): Promise<GenericResponse<T>> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  if (options.profileId) {
    headers["X-Profile-Id"] = options.profileId;
  }

  if (options.formData) {
    delete headers["Content-Type"];
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.formData ?? (options.body === undefined ? undefined : JSON.stringify(options.body)),
    cache: "no-store",
  });

  const payload = (await response.json()) as GenericResponse<T>;

  if (!response.ok || !payload.success) {
    throw payload;
  }

  return payload;
}

export async function getAccessTokenOrRefresh(): Promise<{
  accessToken: string | null;
  refreshedToken: TokenResponse | null;
}> {
  const authCookies = await readAuthCookies();
  let accessToken = authCookies.accessToken ?? null;
  let refreshedToken = null;

  if (!accessToken) {
    refreshedToken = await refreshTokens();
    accessToken = refreshedToken?.accessToken ?? null;
  }

  return { accessToken, refreshedToken };
}

export function unauthorizedResponse(): NextResponse {
  const response = jsonSuccess(null, "No active session", 401);
  clearAuthCookies(response);
  return response;
}

export async function readAuthCookies() {
  const cookieStore = await cookies();

  return {
    accessToken: cookieStore.get(ACCESS_TOKEN_COOKIE)?.value,
    refreshToken: cookieStore.get(REFRESH_TOKEN_COOKIE)?.value,
  };
}

export function setAuthCookies(response: NextResponse, token: TokenResponse) {
  const expires = new Date(token.expiresAt);

  response.cookies.set(ACCESS_TOKEN_COOKIE, token.accessToken, {
    ...authCookieOptions,
    expires,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, token.refreshToken, {
    ...authCookieOptions,
    maxAge: 60 * 60 * 24 * 30,
  });
  response.cookies.set(TOKEN_EXPIRES_AT_COOKIE, token.expiresAt, {
    ...authCookieOptions,
    expires,
  });
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_TOKEN_COOKIE, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
  response.cookies.set(TOKEN_EXPIRES_AT_COOKIE, "", {
    ...authCookieOptions,
    maxAge: 0,
  });
}

export function jsonSuccess<T>(
  data: T,
  message = "OK",
  status = 200,
): NextResponse {
  return NextResponse.json({ success: true, message, data }, { status });
}

export function jsonError(error: unknown): NextResponse {
  const fallbackMessage = "Không thể xử lý yêu cầu. Vui lòng thử lại.";

  if (isBackendError(error)) {
    return NextResponse.json(
      {
        success: false,
        message: error.error?.errorMessage ?? error.message ?? fallbackMessage,
        error: error.error,
      },
      { status: error.statusCode || 400 },
    );
  }

  return NextResponse.json(
    { success: false, message: fallbackMessage },
    { status: 500 },
  );
}

export async function refreshTokens(): Promise<TokenResponse | null> {
  const { refreshToken } = await readAuthCookies();

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await callBackend<TokenResponse>("/auth/refresh", {
      method: "POST",
      body: { refreshToken },
    });

    return response.data;
  } catch {
    return null;
  }
}

function isBackendError(error: unknown): error is GenericResponse<unknown> {
  return Boolean(
    error &&
      typeof error === "object" &&
      "success" in error &&
      "statusCode" in error,
  );
}

export async function proxyBackendGet<T>(
  request: NextRequest,
  backendPath: string,
  options: { requiresProfile?: boolean } = {},
): Promise<NextResponse> {
  const { accessToken, refreshedToken } = await getAccessTokenOrRefresh();

  if (!accessToken) {
    return unauthorizedResponse();
  }

  const requestUrl = new URL(request.url);
  const profileId = requestUrl.searchParams.get("profileId") ?? undefined;

  if (options.requiresProfile !== false && !profileId) {
    return NextResponse.json(
      { success: false, message: "Missing active profile context" },
      { status: 400 },
    );
  }

  requestUrl.searchParams.delete("profileId");
  const queryString = requestUrl.searchParams.toString();
  const path = queryString ? `${backendPath}?${queryString}` : backendPath;
  const backendResponse = await callBackend<T>(path, {
    method: "GET",
    accessToken,
    profileId,
  });
  const response = jsonSuccess(backendResponse.data, backendResponse.message);

  if (refreshedToken) {
    setAuthCookies(response, refreshedToken);
  }

  return response;
}
