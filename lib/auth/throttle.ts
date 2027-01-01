export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const LOGIN_LOCK_MS = 15 * 60 * 1000;
export const LOGIN_MAX_ATTEMPTS = 5;

interface ThrottleEntry {
  attempts: number[];
  lockedUntil: number;
}

const entries = new Map<string, ThrottleEntry>();

export interface ThrottleState {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkLoginThrottle(key: string, now = Date.now()): ThrottleState {
  const entry = entries.get(key);
  if (!entry) return { allowed: true, remaining: LOGIN_MAX_ATTEMPTS, retryAfterSeconds: 0 };
  if (entry.lockedUntil > now) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
    };
  }
  const recent = entry.attempts.filter((time) => now - time < LOGIN_WINDOW_MS);
  if (recent.length >= LOGIN_MAX_ATTEMPTS) {
    entry.attempts = recent;
    entry.lockedUntil = now + LOGIN_LOCK_MS;
    entries.set(key, entry);
    return { allowed: false, remaining: 0, retryAfterSeconds: Math.ceil(LOGIN_LOCK_MS / 1000) };
  }
  entry.attempts = recent;
  if (recent.length === 0) entries.delete(key);
  return { allowed: true, remaining: LOGIN_MAX_ATTEMPTS - recent.length, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string, now = Date.now()): ThrottleState {
  const entry = entries.get(key) ?? { attempts: [], lockedUntil: 0 };
  const recent = entry.attempts.filter((time) => now - time < LOGIN_WINDOW_MS);
  recent.push(now);
  entry.attempts = recent;
  if (recent.length >= LOGIN_MAX_ATTEMPTS) {
    entry.lockedUntil = now + LOGIN_LOCK_MS;
  }
  entries.set(key, entry);
  return checkLoginThrottle(key, now);
}

export function clearLoginFailures(key: string): void {
  entries.delete(key);
}

export function resetLoginThrottle(): void {
  entries.clear();
}
