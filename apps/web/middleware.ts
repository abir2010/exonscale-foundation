import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAuthEnforcementMode } from "./lib/env";

const protectedPaths = ["/operations", "/settings"];

function isProtectedRoute(pathname: string) {
  return protectedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function middleware(request: NextRequest) {
  if (!isProtectedRoute(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const mode = getAuthEnforcementMode();
  const hasSession = Boolean(request.cookies.get("exonscale_session")?.value);

  if (mode === "strict" && !hasSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", request.nextUrl.pathname);

    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();

  if (mode === "soft" && !hasSession) {
    response.headers.set("x-exonscale-auth-warning", "missing-session-cookie");
  }

  return response;
}

export const config = {
  matcher: ["/operations/:path*", "/settings/:path*"]
};
