import { describe, expect, it } from "vitest";
import {
  GOOGLE_AUTH_ENDPOINT,
  buildGoogleAuthUrl,
  createOAuthState,
  isAllowedEmail,
  parseAllowedEmails,
} from "@/lib/auth/google";

describe("google oauth helpers", () => {
  it("parses and normalises the admin email allowlist", () => {
    expect(parseAllowedEmails(" Admin@Example.com, owner@gmail.com ,, ")).toEqual([
      "admin@example.com",
      "owner@gmail.com",
    ]);
    expect(parseAllowedEmails(undefined)).toEqual([]);
  });

  it("matches allowed emails case-insensitively", () => {
    const allowed = ["admin@example.com"];
    expect(isAllowedEmail("ADMIN@example.com", allowed)).toBe(true);
    expect(isAllowedEmail("someone@example.com", allowed)).toBe(false);
  });

  it("builds the Google authorization URL with the expected parameters", () => {
    const url = new URL(
      buildGoogleAuthUrl(
        { clientId: "client-123.apps.googleusercontent.com", redirectUri: "http://localhost:3001/api/auth/google/callback" },
        "state-abc",
      ),
    );
    expect(url.origin + url.pathname).toBe(GOOGLE_AUTH_ENDPOINT);
    expect(url.searchParams.get("client_id")).toBe("client-123.apps.googleusercontent.com");
    expect(url.searchParams.get("redirect_uri")).toBe("http://localhost:3001/api/auth/google/callback");
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("scope")).toBe("openid email profile");
    expect(url.searchParams.get("state")).toBe("state-abc");
    expect(url.searchParams.get("prompt")).toBe("select_account");
  });

  it("creates unique, url-safe oauth state values", () => {
    const a = createOAuthState();
    const b = createOAuthState();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(a.length).toBeGreaterThanOrEqual(24);
  });
});
