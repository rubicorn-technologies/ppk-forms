import { beforeEach, describe, expect, it } from "vitest";
import {
  LOGIN_LOCK_MS,
  LOGIN_MAX_ATTEMPTS,
  checkLoginThrottle,
  clearLoginFailures,
  recordLoginFailure,
  resetLoginThrottle,
} from "@/lib/auth/throttle";

describe("login throttle", () => {
  beforeEach(() => {
    resetLoginThrottle();
  });

  it("allows the first attempt", () => {
    const state = checkLoginThrottle("1.2.3.4", 1000);
    expect(state.allowed).toBe(true);
    expect(state.remaining).toBe(LOGIN_MAX_ATTEMPTS);
  });

  it("locks after the maximum number of failures", () => {
    const start = 10_000;
    for (let i = 0; i < LOGIN_MAX_ATTEMPTS; i += 1) {
      const state = recordLoginFailure("1.2.3.4", start + i);
      if (i < LOGIN_MAX_ATTEMPTS - 1) expect(state.allowed).toBe(true);
    }
    const locked = checkLoginThrottle("1.2.3.4", start + 100);
    expect(locked.allowed).toBe(false);
    expect(locked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("unlocks after the lock window passes", () => {
    const start = 20_000;
    for (let i = 0; i < LOGIN_MAX_ATTEMPTS; i += 1) recordLoginFailure("1.2.3.4", start + i);
    expect(checkLoginThrottle("1.2.3.4", start + 100).allowed).toBe(false);
    expect(checkLoginThrottle("1.2.3.4", start + LOGIN_LOCK_MS + 1000).allowed).toBe(true);
  });

  it("tracks each key separately and clears on success", () => {
    for (let i = 0; i < LOGIN_MAX_ATTEMPTS; i += 1) recordLoginFailure("a", 1000 + i);
    expect(checkLoginThrottle("a", 2000).allowed).toBe(false);
    expect(checkLoginThrottle("b", 2000).allowed).toBe(true);
    clearLoginFailures("a");
    expect(checkLoginThrottle("a", 2000).allowed).toBe(true);
  });
});
