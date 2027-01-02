import { NextRequest, NextResponse } from "next/server";
import {
  DENIED_EMAIL_COOKIE,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_TTL_SECONDS,
  buildGoogleAuthUrl,
  createOAuthState,
  getGoogleConfig,
} from "@/lib/auth/google";
import { getClientIp } from "@/lib/auth/guard";
import { SESSION_COOKIE } from "@/lib/auth/session";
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
  // Starting a new sign-in always drops the previous session so a different
  // Google account cannot inherit admin access from the old cookie.
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(DENIED_EMAIL_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
