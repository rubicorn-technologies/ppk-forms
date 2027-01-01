import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, setSessionCookie } from "@/lib/auth/session";
import { checkLoginThrottle, clearLoginFailures, recordLoginFailure } from "@/lib/auth/throttle";
import { getClientIp, isSameOrigin } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const ip = getClientIp(request);
  const state = checkLoginThrottle(ip);
  if (!state.allowed) {
    return NextResponse.json(
      {
        error: "Too many login attempts. Please try again later.",
        retryAfterSeconds: state.retryAfterSeconds,
      },
      { status: 429, headers: { "Retry-After": String(state.retryAfterSeconds) } },
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  const hash = process.env.ADMIN_PASSWORD_HASH || "";
  if (!hash) {
    return NextResponse.json(
      { error: "Admin password is not configured on the server." },
      { status: 500 },
    );
  }

  const valid = await verifyPassword(password, hash);
  if (!valid) {
    const next = recordLoginFailure(ip);
    return NextResponse.json(
      {
        error: "Incorrect password.",
        remainingAttempts: next.remaining,
        retryAfterSeconds: next.retryAfterSeconds,
      },
      { status: 401 },
    );
  }

  clearLoginFailures(ip);
  try {
    const { token } = createSession();
    await setSessionCookie(token);
  } catch (error) {
    console.error("[auth] session creation failed", error);
    return NextResponse.json({ error: "Session could not be created." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, user: { sub: "super-admin" } });
}
