import {
  createPublicKey,
  randomBytes,
  verify as verifySignature,
  type JsonWebKey as CryptoJsonWebKey,
} from "node:crypto";

export const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
export const GOOGLE_CERTS_ENDPOINT = "https://www.googleapis.com/oauth2/v3/certs";
export const OAUTH_STATE_COOKIE = "pnk_oauth_state";
export const OAUTH_STATE_TTL_SECONDS = 10 * 60;
export const DENIED_EMAIL_COOKIE = "pnk_denied_email";
export const DENIED_EMAIL_TTL_SECONDS = 5 * 60;
export const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

export interface GoogleConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  allowedEmails: string[];
}

export interface GoogleProfile {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

export function parseAllowedEmails(raw: string | undefined): string[] {
  return (raw || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedEmail(email: string, allowedEmails: string[]): boolean {
  return allowedEmails.includes(email.trim().toLowerCase());
}

export function getGoogleConfig(origin: string): GoogleConfig | null {
  const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
  const allowedEmails = parseAllowedEmails(process.env.ADMIN_EMAILS);
  if (!clientId || !clientSecret || allowedEmails.length === 0) return null;
  const base = (process.env.NEXT_PUBLIC_SITE_URL || origin || "").replace(/\/+$/, "");
  const redirectUri =
    (process.env.GOOGLE_REDIRECT_URI || "").trim() || base + "/api/auth/google/callback";
  return { clientId, clientSecret, redirectUri, allowedEmails };
}

export function createOAuthState(): string {
  return randomBytes(24).toString("base64url");
}

export function buildGoogleAuthUrl(
  config: Pick<GoogleConfig, "clientId" | "redirectUri">,
  state: string,
): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
    access_type: "online",
  });
  return GOOGLE_AUTH_ENDPOINT + "?" + params.toString();
}

export async function exchangeCodeForIdToken(config: GoogleConfig, code: string): Promise<string> {
  const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error("Google token exchange failed: " + response.status + " " + detail.slice(0, 300));
  }
  const json = (await response.json()) as { id_token?: string };
  if (!json.id_token) throw new Error("Google token response did not include an id_token.");
  return json.id_token;
}

interface GoogleJwk {
  kid?: string;
  alg?: string;
  use?: string;
  kty?: string;
  n?: string;
  e?: string;
  [key: string]: unknown;
}

let certsCache: { keys: Map<string, GoogleJwk>; expiresAt: number } | null = null;

async function fetchGoogleKeys(): Promise<Map<string, GoogleJwk>> {
  const response = await fetch(GOOGLE_CERTS_ENDPOINT, { cache: "no-store" });
  if (!response.ok) throw new Error("Google certs fetch failed: " + response.status);
  const json = (await response.json()) as { keys?: GoogleJwk[] };
  const keys = new Map<string, GoogleJwk>();
  for (const key of json.keys || []) {
    if (key.kid) keys.set(key.kid, key);
  }
  certsCache = { keys, expiresAt: Date.now() + 60 * 60 * 1000 };
  return keys;
}

async function getGoogleKey(kid: string): Promise<GoogleJwk | null> {
  if (!certsCache || certsCache.expiresAt <= Date.now()) {
    await fetchGoogleKeys();
  }
  let key = certsCache?.keys.get(kid) ?? null;
  if (!key) {
    await fetchGoogleKeys();
    key = certsCache?.keys.get(kid) ?? null;
  }
  return key;
}

interface GoogleIdTokenPayload {
  iss?: string;
  aud?: string;
  exp?: number;
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export async function verifyGoogleIdToken(
  idToken: string,
  clientId: string,
  now = Math.floor(Date.now() / 1000),
): Promise<GoogleProfile | null> {
  const parts = idToken.split(".");
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signaturePart] = parts;

  let header: { alg?: string; kid?: string };
  let payload: GoogleIdTokenPayload;
  try {
    header = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8")) as {
      alg?: string;
      kid?: string;
    };
    payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8")) as GoogleIdTokenPayload;
  } catch {
    return null;
  }

  if (header.alg !== "RS256" || typeof header.kid !== "string") return null;

  let jwk: GoogleJwk | null = null;
  try {
    jwk = await getGoogleKey(header.kid);
  } catch {
    return null;
  }
  if (!jwk) return null;

  let valid = false;
  try {
    const key = createPublicKey({ key: jwk as unknown as CryptoJsonWebKey, format: "jwk" });
    valid = verifySignature(
      "RSA-SHA256",
      Buffer.from(headerPart + "." + payloadPart),
      key,
      Buffer.from(signaturePart, "base64url"),
    );
  } catch {
    return null;
  }
  if (!valid) return null;

  if (!payload.iss || !GOOGLE_ISSUERS.includes(payload.iss)) return null;
  if (payload.aud !== clientId) return null;
  if (typeof payload.exp !== "number" || payload.exp <= now) return null;
  if (typeof payload.sub !== "string" || typeof payload.email !== "string") return null;
  if (payload.email_verified !== true) return null;

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name,
    picture: payload.picture,
  };
}
