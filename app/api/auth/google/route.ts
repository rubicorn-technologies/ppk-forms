import { NextRequest, NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_TTL_SECONDS,
  buildGoogleAuthUrl,
  createOAuthState,
  getGoogleConfig,
} from "@/lib/auth/google";
import { getClientIp } from "@/lib/auth/guard";
import { checkLoginThrottle } from "@/lib/auth/throttle";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const throttle = checkLoginThrottle("oauth:" + getClientIp(request));
  if (!throttle.allowed) {
    return NextResponse.redirect(new URL("/admin/login?error=throttled", request.url));
  }

  const config = getGoogleConfig(request.nextUrl.origin);
  if (!config) {
    return NextResponse.redirect(new URL("/admin/login?error=config", request.url));
  }

  const state = createOAuthState();
  const response = NextResponse.redirect(buildGoogleAuthUrl(config, state));
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: OAUTH_STATE_TTL_SECONDS,
  });
  return response;
}
