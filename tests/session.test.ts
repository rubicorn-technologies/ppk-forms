import { describe, expect, it } from "vitest";
import {
  SESSION_SUBJECT,
  createSessionToken,
  isSessionAllowed,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/auth/session";

const SECRET = "test-secret-that-is-long-enough-for-hmac";

function payload(overrides: Partial<SessionPayload> = {}): SessionPayload {
  const now = 1_800_000_000;
  return { sub: SESSION_SUBJECT, iat: now, exp: now + 3600, jti: "test-jti", ...overrides };
}

describe("session tokens", () => {
  it("round-trips a valid token", () => {
    const token = createSessionToken(payload(), SECRET);
    const verified = verifySessionToken(token, SECRET, 1_800_000_100);
    expect(verified?.sub).toBe(SESSION_SUBJECT);
    expect(verified?.jti).toBe("test-jti");
  });

  it("rejects a tampered token", () => {
    const token = createSessionToken(payload(), SECRET);
    const [body, signature] = token.split(".");
    const tampered = body + "." + signature.slice(0, -2) + "xx";
    expect(verifySessionToken(tampered, SECRET, 1_800_000_100)).toBeNull();
  });

  it("rejects a token signed with another secret", () => {
    const token = createSessionToken(payload(), SECRET);
    expect(verifySessionToken(token, "another-secret-value-here", 1_800_000_100)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const token = createSessionToken(payload(), SECRET);
    expect(verifySessionToken(token, SECRET, 1_800_003_601)).toBeNull();
  });

  it("rejects tokens for another subject", () => {
    const token = createSessionToken(payload({ sub: "someone-else" }), SECRET);
    expect(verifySessionToken(token, SECRET, 1_800_000_100)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    expect(verifySessionToken("", SECRET)).toBeNull();
    expect(verifySessionToken("only-one-part", SECRET)).toBeNull();
    expect(verifySessionToken("a.b.c", SECRET)).toBeNull();
    expect(verifySessionToken("abc.def", "")).toBeNull();
  });

  it("only allows sessions whose email is on the admin allowlist", () => {
    const allowed = ["admin@example.com", "owner@gmail.com"];
    expect(isSessionAllowed("ADMIN@example.com", allowed, true)).toBe(true);
    expect(isSessionAllowed("someone@example.com", allowed, true)).toBe(false);
    expect(isSessionAllowed(undefined, allowed, true)).toBe(false);
    expect(isSessionAllowed("", allowed, true)).toBe(false);
    // An empty allowlist denies everyone in production, but stays usable in local dev.
    expect(isSessionAllowed("admin@example.com", [], true)).toBe(false);
    expect(isSessionAllowed("admin@example.com", [], false)).toBe(true);
  });
});
