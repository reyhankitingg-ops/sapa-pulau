// Web Standard / Cloudflare Workers Auth Helpers (Web Crypto API only — zero Node-only imports)

export const SESSION_COOKIE_NAME = 'sapa_pulau_session';
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const DEFAULT_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const JWKS_CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes

export interface SessionUser {
  sub: string;
  email: string;
  name: string;
}

export interface VerifiedGoogleToken extends SessionUser {
  aud: string;
  exp: number;
}

export type GoogleIdTokenVerifier = (
  idToken: string,
  clientId: string,
) => Promise<VerifiedGoogleToken>;

interface SessionPayload extends SessionUser {
  iat: number;
  exp: number;
}

interface GoogleJwk extends JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
}

interface GoogleJwksResponse {
  keys?: GoogleJwk[];
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

let cachedJwks: { keys: GoogleJwk[]; expiresAt: number } | null = null;

export function clearJwksCache(): void {
  cachedJwks = null;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array<ArrayBuffer> {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + padding);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeJsonBase64Url(obj: unknown): string {
  return bytesToBase64Url(textEncoder.encode(JSON.stringify(obj)));
}

function decodeJsonBase64Url<T>(b64url: string): T {
  const bytes = base64UrlToBytes(b64url);
  return JSON.parse(textDecoder.decode(bytes)) as T;
}

async function importHmacKey(secret: string, usages: KeyUsage[]): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    usages,
  );
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      result[key] = val;
    }
  }
  return result;
}

export async function createSessionCookie(
  user: SessionUser,
  secret: string,
  options: { secure?: boolean; maxAgeSeconds?: number } = {},
): Promise<string> {
  const maxAge = options.maxAgeSeconds ?? DEFAULT_SESSION_MAX_AGE_SECONDS;
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: user.sub,
    email: user.email,
    name: user.name,
    iat: nowSeconds,
    exp: nowSeconds + maxAge,
  };

  const payloadB64 = encodeJsonBase64Url(payload);
  const key = await importHmacKey(secret, ['sign']);
  const sigBuffer = await crypto.subtle.sign('HMAC', key, textEncoder.encode(payloadB64));
  const signatureB64 = bytesToBase64Url(new Uint8Array(sigBuffer));
  const token = `${payloadB64}.${signatureB64}`;

  const attributes = [
    `${SESSION_COOKIE_NAME}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (options.secure !== false) {
    attributes.push('Secure');
  }
  return attributes.join('; ');
}

export function createLogoutCookie(options: { secure?: boolean } = {}): string {
  const attributes = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (options.secure !== false) {
    attributes.push('Secure');
  }
  return attributes.join('; ');
}

export async function verifySessionCookie(
  cookieHeader: string | null,
  secret: string,
): Promise<SessionUser | null> {
  if (!cookieHeader || !secret) return null;

  const cookies = parseCookies(cookieHeader);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) return null;

  try {
    const key = await importHmacKey(secret, ['verify']);
    const sigBytes = base64UrlToBytes(signatureB64);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      textEncoder.encode(payloadB64),
    );
    if (!valid) return null;

    const payload = decodeJsonBase64Url<Partial<SessionPayload>>(payloadB64);
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (
      typeof payload.sub !== 'string' ||
      !payload.sub ||
      typeof payload.email !== 'string' ||
      !payload.email ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSeconds
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === 'string' ? payload.name : payload.email,
    };
  } catch {
    return null;
  }
}

async function fetchGoogleJwks(fetcher: typeof fetch, forceRefresh: boolean): Promise<GoogleJwk[]> {
  const now = Date.now();
  if (!forceRefresh && cachedJwks && cachedJwks.expiresAt > now) {
    return cachedJwks.keys;
  }

  const res = await fetcher(GOOGLE_JWKS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Google JWKS (HTTP ${res.status})`);
  }
  const data = (await res.json()) as GoogleJwksResponse;
  const keys = Array.isArray(data.keys) ? data.keys : [];
  cachedJwks = { keys, expiresAt: now + JWKS_CACHE_TTL_MS };
  return keys;
}

export async function verifyGoogleIdToken(
  idToken: string,
  clientId: string,
  options: { fetcher?: typeof fetch; nowSeconds?: number } = {},
): Promise<VerifiedGoogleToken> {
  if (!idToken || !clientId) {
    throw new Error('Missing Google ID token or client ID');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT');
  }
  const [headerB64, payloadB64, signatureB64] = parts;

  const header = decodeJsonBase64Url<{ alg?: string; kid?: string }>(headerB64);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Google ID token header');
  }

  const payload = decodeJsonBase64Url<{
    iss?: string;
    aud?: string;
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    exp?: number;
  }>(payloadB64);

  const validIssuers = ['https://accounts.google.com', 'accounts.google.com'];
  if (!payload.iss || !validIssuers.includes(payload.iss)) {
    throw new Error('Invalid Google ID token issuer');
  }
  if (payload.aud !== clientId) {
    throw new Error('Google ID token audience mismatch');
  }

  const nowSeconds = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) {
    throw new Error('Google ID token has expired');
  }
  if (
    typeof payload.sub !== 'string' ||
    !payload.sub.trim() ||
    typeof payload.email !== 'string' ||
    payload.email.trim().length === 0
  ) {
    throw new Error('Google ID token missing subject or email');
  }
  if (payload.email_verified !== true) {
    throw new Error('Google account email is not verified');
  }

  const fetcher = options.fetcher ?? fetch;
  let keys = await fetchGoogleJwks(fetcher, false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await fetchGoogleJwks(fetcher, true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) {
    throw new Error('Matching Google JWKS key not found');
  }

  const publicKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  const signingInput = textEncoder.encode(`${headerB64}.${payloadB64}`);
  const sigBytes = base64UrlToBytes(signatureB64);
  const verified = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    publicKey,
    sigBytes,
    signingInput,
  );
  if (!verified) {
    throw new Error('Invalid Google ID token signature');
  }

  const normalizedEmail = payload.email.trim();
  return {
    sub: payload.sub.trim(),
    email: normalizedEmail,
    name:
      typeof payload.name === 'string' && payload.name.trim()
        ? payload.name.trim()
        : normalizedEmail,
    aud: payload.aud,
    exp: payload.exp,
  };
}
