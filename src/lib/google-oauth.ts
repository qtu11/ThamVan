import 'server-only';
import {
  createHash,
  createHmac,
  createPublicKey,
  randomBytes,
  timingSafeEqual,
  verify as verifySignature,
  type webcrypto,
} from 'node:crypto';
import { z } from '@/lib/validation';

type GoogleJwk = webcrypto.JsonWebKey & { kid?: string };

export const googleOAuthCookie = 'tv-google-oauth';
export const googleCallbackPath = '/auth/google/callback';

const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_CERTS_ENDPOINT = 'https://www.googleapis.com/oauth2/v3/certs';
const TRANSACTION_TTL_MS = 15 * 60 * 1000;

const transactionSchema = z.object({
  state: z.string().min(16).max(256),
  nonce: z.string().min(16).max(256),
  codeVerifier: z.string().min(32).max(256),
  redirectUri: z.string().url(),
  exp: z.number().int().positive(),
});

const jwtHeaderSchema = z.object({
  alg: z.literal('RS256'),
  kid: z.string().min(1),
});

const idTokenClaimsSchema = z.object({
  iss: z.enum(['https://accounts.google.com', 'accounts.google.com']),
  aud: z.union([z.string(), z.array(z.string())]),
  azp: z.string().optional(),
  sub: z.string().min(1),
  email: z.string().email().max(254),
  email_verified: z.literal(true),
  nonce: z.string().min(1),
  exp: z.number(),
  iat: z.number().optional(),
  name: z.string().max(200).optional(),
  picture: z.string().url().max(2000).optional(),
});

export type GoogleOAuthTransaction = z.infer<typeof transactionSchema>;

export type VerifiedGoogleUser = {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
};

type CachedJwks = {
  keys: Map<string, GoogleJwk>;
  expiresAt: number;
};

let jwksCache: CachedJwks | null = null;
let jwksInflight: Promise<Map<string, GoogleJwk> | null> | null = null;

export function clearGoogleJwksCache() {
  jwksCache = null;
  jwksInflight = null;
}

function googleCredentials() {
  if (process.env.AUTH_GOOGLE_ENABLED?.trim().toLowerCase() === 'false') return null;
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function googleConfigured() {
  return googleCredentials() !== null;
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function signPayload(payloadB64: string, secret: string) {
  return createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createGoogleAuthTransaction(redirectUri: string) {
  const creds = googleCredentials();
  if (!creds) return null;

  const state = randomBytes(32).toString('base64url');
  const nonce = randomBytes(32).toString('base64url');
  const codeVerifier = randomBytes(48).toString('base64url');
  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url');

  const tx: GoogleOAuthTransaction = {
    state,
    nonce,
    codeVerifier,
    redirectUri,
    exp: Date.now() + TRANSACTION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(tx), 'utf8').toString('base64url');
  const cookieValue = `${payloadB64}.${signPayload(payloadB64, creds.clientSecret)}`;

  const url = new URL(GOOGLE_AUTH_ENDPOINT);
  url.searchParams.set('client_id', creds.clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('prompt', 'select_account');

  return { url: url.href, cookieValue, maxAge: TRANSACTION_TTL_MS / 1000 };
}

export function parseGoogleAuthTransaction(
  cookieValue: string | undefined,
  stateParam: string | null,
): GoogleOAuthTransaction | null {
  const creds = googleCredentials();
  if (!creds || !cookieValue || !stateParam) return null;

  const dot = cookieValue.indexOf('.');
  if (dot <= 0 || dot !== cookieValue.lastIndexOf('.')) return null;

  const payloadB64 = cookieValue.slice(0, dot);
  const sigB64 = cookieValue.slice(dot + 1);
  if (!safeEqual(sigB64, signPayload(payloadB64, creds.clientSecret))) return null;

  let raw: unknown;
  try {
    raw = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) return null;

  const tx = parsed.data;
  if (Date.now() >= tx.exp) return null;
  if (!safeEqual(tx.state, stateParam)) return null;
  const pathname = new URL(tx.redirectUri).pathname;
  if (pathname !== googleCallbackPath && pathname !== '/api/auth/callback') return null;

  return tx;
}

function parseMaxAgeSeconds(cacheControl: string | null) {
  const match = cacheControl?.match(/max-age=(\d+)/i);
  const seconds = match ? Number(match[1]) : 3600;
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 86400) : 3600;
}

async function loadGoogleJwks(): Promise<Map<string, GoogleJwk> | null> {
  if (jwksInflight) return jwksInflight;
  jwksInflight = (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(GOOGLE_CERTS_ENDPOINT, {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) {
          if (res.status >= 500 && attempt === 0) continue;
          console.error('[google-oauth] JWKS HTTP error:', res.status);
          return null;
        }
        const body = (await res.json().catch(() => null)) as { keys?: GoogleJwk[] } | null;
        if (!body?.keys || !Array.isArray(body.keys)) return null;

        const keys = new Map<string, GoogleJwk>();
        for (const key of body.keys) {
          if (key.kid && key.kty === 'RSA') {
            keys.set(key.kid, key);
          }
        }
        jwksCache = {
          keys,
          expiresAt: Date.now() + parseMaxAgeSeconds(res.headers.get('cache-control')) * 1000,
        };
        return keys;
      } catch (err) {
        if (attempt === 0) continue;
        console.error('[google-oauth] JWKS fetch failed:', err instanceof Error ? err.message : err);
        return null;
      }
    }
    return null;
  })();
  try {
    return await jwksInflight;
  } finally {
    jwksInflight = null;
  }
}

async function fetchGoogleJwk(kid: string, forceRefresh = false): Promise<GoogleJwk | null> {
  const now = Date.now();
  if (!forceRefresh && jwksCache && now < jwksCache.expiresAt) {
    const cached = jwksCache.keys.get(kid);
    if (cached) return cached;
  }
  const keys = await loadGoogleJwks();
  return keys?.get(kid) ?? null;
}

export async function verifyGoogleIdToken(
  idToken: string,
  expectedNonce: string,
): Promise<VerifiedGoogleUser | null> {
  const creds = googleCredentials();
  if (!creds) return null;

  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;

  let headerJson: unknown;
  let claimsJson: unknown;
  try {
    headerJson = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    claimsJson = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  const header = jwtHeaderSchema.safeParse(headerJson);
  if (!header.success) return null;

  let jwk = await fetchGoogleJwk(header.data.kid, false);
  if (!jwk) {
    // Key rotation fallback: refresh Google JWKS once when kid is unseen.
    jwk = await fetchGoogleJwk(header.data.kid, true);
  }
  if (!jwk) return null;

  const signature = Buffer.from(sigB64, 'base64url');
  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'ascii');
  const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
  if (!verifySignature('RSA-SHA256', signingInput, publicKey, signature)) return null;

  const parsedClaims = idTokenClaimsSchema.safeParse(claimsJson);
  if (!parsedClaims.success) return null;

  const claims = parsedClaims.data;
  const audValid = Array.isArray(claims.aud)
    ? claims.aud.includes(creds.clientId) && claims.azp === creds.clientId
    : claims.aud === creds.clientId;
  if (!audValid) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  // Allow +/- 5 minutes of clock skew (common on desktop Windows clocks).
  if (claims.exp <= nowSec - 300) {
    console.error('[google-oauth] id_token expired:', claims.exp, 'now:', nowSec);
    return null;
  }
  if (claims.iat !== undefined && claims.iat > nowSec + 300) {
    console.error('[google-oauth] id_token iat in future:', claims.iat, 'now:', nowSec);
    return null;
  }
  if (!safeEqual(claims.nonce, expectedNonce)) {
    console.error('[google-oauth] id_token nonce mismatch');
    return null;
  }

  return {
    sub: claims.sub,
    email: claims.email.trim().toLowerCase(),
    name: claims.name?.trim() || undefined,
    picture: claims.picture,
  };
}

export async function exchangeGoogleCode(
  code: string,
  tx: GoogleOAuthTransaction,
): Promise<VerifiedGoogleUser | null> {
  const creds = googleCredentials();
  if (!creds) return null;

  const body = new URLSearchParams({
    code,
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
    redirect_uri: tx.redirectUri,
    grant_type: 'authorization_code',
    code_verifier: tx.codeVerifier,
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(GOOGLE_TOKEN_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        cache: 'no-store',
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
        if (res.status >= 500 && attempt === 0) continue;
        console.error('[google-oauth] token exchange HTTP error:', res.status, errBody?.error);
        return null;
      }

      const json = (await res.json().catch(() => null)) as { id_token?: unknown } | null;
      if (!json || typeof json.id_token !== 'string') {
        console.error('[google-oauth] token response missing id_token');
        return null;
      }

      return verifyGoogleIdToken(json.id_token, tx.nonce);
    } catch (err) {
      if (attempt === 0) continue;
      console.error(
        '[google-oauth] token exchange failed:',
        err instanceof Error ? err.message : err,
      );
      return null;
    }
  }
  return null;
}
