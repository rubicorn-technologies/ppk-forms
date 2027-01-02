import { NextRequest, NextResponse } from "next/server";
import {
  DENIED_EMAIL_COOKIE,
  DENIED_EMAIL_TTL_SECONDS,
  OAUTH_STATE_COOKIE,
  exchangeCodeForIdToken,
  getGoogleConfig,
  isAllowedEmail,
  verifyGoogleIdToken,
} from "@/lib/auth/google";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSession } from "@/lib/auth/session";
import { getClientIp } from "@/lib/auth/guard";
import { checkLoginThrottle, clearLoginFailures, recordLoginFailure } from "@/lib/auth/throttle";

export const dynamic = "force-dynamic";

function loginError(request: NextRequest, code: string, deniedEmail?: string): NextResponse {
  const response = NextResponse.redirect(new URL("/admin/login?error=" + code, request.url));
  if (code === "not_allowed" && deniedEmail) {
    response.cookies.set(DENIED_EMAIL_COOKIE, deniedEmail, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: DENIED_EMAIL_TTL_SECONDS,
    });
  }
  response.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  // A failed or rejected sign-in must never leave a previous admin session active,
  // otherwise the browser keeps admin access and the error page redirects to /admin.
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const throttleKey = "oauth:" + getClientIp(request);
  const throttle = checkLoginThrottle(throttleKey);
  if (!throttle.allowed) return loginError(request, "throttled");

  const config = getGoogleConfig(url.origin);
  if (!config) return loginError(request, "config");

  const googleError = url.searchParams.get("error");
  if (googleError) {
    return loginError(request, googleError === "access_denied" ? "denied" : "google");
  }

  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const expectedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value || "";
  if (!code || !state || !expectedState || state !== expectedState) {
    recordLoginFailure(throttleKey);
    return loginError(request, "state");
  }

  try {
    const idToken = await exchangeCodeForIdToken(config, code);
    const profile = await verifyGoogleIdToken(idToken, config.clientId);
    if (!profile) {
      recordLoginFailure(throttleKey);
      return loginError(request, "verify");
    }
    if (!isAllowedEmail(profile.email, config.allowedEmails)) {
      recordLoginFailure(throttleKey);
      return loginError(request, "not_allowed", profile.email);
    }

    clearLoginFailures(throttleKey);
    const { token } = createSession(profile.email);
    const response = NextResponse.redirect(new URL("/admin", request.url));
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    response.cookies.set(OAUTH_STATE_COOKIE, "", {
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
  } catch (error) {
    console.error("[auth] Google sign-in failed", error);
    recordLoginFailure(throttleKey);
    return loginError(request, "exchange");
  }
}
