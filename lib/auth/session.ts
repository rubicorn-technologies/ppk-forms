import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { isAllowedEmail, parseAllowedEmails } from "./google";

export const SESSION_COOKIE = "pnk_session";
export const SESSION_TTL_SECONDS = 8 * 60 * 60;
export const SESSION_SUBJECT = "super-admin";

export interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
  jti: string;
  email?: string;
}

function encode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function sign(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function createSessionToken(payload: SessionPayload, secret: string): string {
  const body = encode(JSON.stringify(payload));
  return body + "." + sign(body, secret);
}

export function verifySessionToken(
  token: string,
  secret: string,
  now = Math.floor(Date.now() / 1000),
): SessionPayload | null {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  const expected = sign(body, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!payload || typeof payload.sub !== "string" || typeof payload.exp !== "number") return null;
    if (payload.sub !== SESSION_SUBJECT) return null;
    if (payload.exp <= now) return null;
    if (typeof payload.iat === "number" && payload.iat > now + 60) return null;
    return payload;
  } catch {
    return null;
  }
}

export function createSession(
  email?: string,
  now = Math.floor(Date.now() / 1000),
): { token: string; payload: SessionPayload } {
  const payload: SessionPayload = {
    sub: SESSION_SUBJECT,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    jti: randomUUID(),
    ...(email ? { email } : {}),
  };
  return { token: createSessionToken(payload, getSessionSecret()), payload };
}

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET is not configured. Set a 32+ character secret in the environment.");
  }
  return "palle-pandhem-kodi-local-dev-secret-change-me";
}

/**
 * A session is only valid while its email is still on the ADMIN_EMAILS allowlist.
 * In production an empty allowlist denies every session; in local development an
 * unset allowlist is tolerated so the app can run without Google credentials.
 */
export function isSessionAllowed(
  email: string | undefined,
  allowedEmails: string[],
  isProduction = process.env.NODE_ENV === "production",
): boolean {
  if (allowedEmails.length === 0) return !isProduction;
  if (!email) return false;
  return isAllowedEmail(email, allowedEmails);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = verifySessionToken(token, getSessionSecret());
  if (!session) return null;
  if (!isSessionAllowed(session.email, parseAllowedEmails(process.env.ADMIN_EMAILS))) return null;
  return session;
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
