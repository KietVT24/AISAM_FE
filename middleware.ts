import { NextResponse, type NextRequest } from "next/server";

const ACCESS_TOKEN_COOKIE = "aisam_access_token";
const REFRESH_TOKEN_COOKIE = "aisam_refresh_token";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAccessToken = request.cookies.has(ACCESS_TOKEN_COOKIE);
  const hasRefreshToken = request.cookies.has(REFRESH_TOKEN_COOKIE);

  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/brands") ||
    pathname.startsWith("/calendar") ||
    pathname.startsWith("/content") ||
    pathname.startsWith("/social-connect") ||
    pathname.startsWith("/social-callback") ||
    pathname.startsWith("/setup") ||
    pathname === "/subscription/success" ||
    pathname === "/subscription/cancel";

  if (isProtectedRoute && !hasAccessToken && !hasRefreshToken) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (
    ["/login", "/register"].includes(pathname) &&
    (hasAccessToken || hasRefreshToken)
  ) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/brands/:path*",
    "/calendar/:path*",
    "/content/:path*",
    "/social-connect/:path*",
    "/social-callback/:path*",
    "/setup/:path*",
    "/subscription/success",
    "/subscription/cancel",
    "/login",
    "/register",
  ],
};
