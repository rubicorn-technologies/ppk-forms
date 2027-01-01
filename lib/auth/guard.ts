import { NextResponse, type NextRequest } from "next/server";
import { getSession, type SessionPayload } from "./session";

export function unauthorizedResponse(): NextResponse {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return Boolean(host) && originHost === host;
  } catch {
    return false;
  }
}

export async function requireAdminApi(
  request: NextRequest,
): Promise<{ session: SessionPayload; response?: never } | { session?: never; response: NextResponse }> {
  const session = await getSession();
  if (!session) return { response: unauthorizedResponse() };
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method) && !isSameOrigin(request)) {
    return { response: NextResponse.json({ error: "Invalid request origin" }, { status: 403 }) };
  }
  return { session };
}
