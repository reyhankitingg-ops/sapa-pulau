import type { D1Database, Fetcher } from '@cloudflare/workers-types';
import {
  createLogoutCookie,
  createSessionCookie,
  verifyGoogleIdToken,
  verifySessionCookie,
  type GoogleIdTokenVerifier,
} from './auth';
import {
  getUserSyncBlob,
  isValidAppState,
  upsertUser,
  upsertUserSyncBlob,
} from './sync';

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  GOOGLE_CLIENT_ID?: string;
  SESSION_SECRET?: string;
}

export interface WorkerDeps {
  verifyGoogleToken?: GoogleIdTokenVerifier;
}

const MAX_SYNC_PAYLOAD_BYTES = 512 * 1024;

function logApiEvent(event: Record<string, unknown>): void {
  console.log(
    JSON.stringify({
      service: 'sapa-pulau',
      ts: new Date().toISOString(),
      ...event,
    }),
  );
}

function jsonResponse(
  body: unknown,
  init: ResponseInit = {},
): Response {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json; charset=utf-8');
  }
  headers.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(body), { ...init, headers });
}

export function createWorkerHandler(deps: WorkerDeps = {}) {
  const verifyGoogle = deps.verifyGoogleToken ?? verifyGoogleIdToken;

  return {
    async fetch(request: Request, env: Env): Promise<Response> {
      const url = new URL(request.url);
      const { pathname } = url;

      if (!pathname.startsWith('/api/')) {
        return env.ASSETS.fetch(
          request as unknown as Parameters<Fetcher['fetch']>[0],
        ) as unknown as Promise<Response>;
      }

      const startMs = Date.now();
      const method = request.method.toUpperCase();
      const isHttps = url.protocol === 'https:';
      const googleClientId = env.GOOGLE_CLIENT_ID?.trim() || '';
      const sessionSecret = env.SESSION_SECRET?.trim() || '';
      const googleAuthConfigured = Boolean(googleClientId && sessionSecret);

      let response: Response;
      try {
        if (pathname === '/api/health' && method === 'GET') {
          response = jsonResponse({
            ok: true,
            service: 'sapa-pulau',
            googleAuthConfigured,
          });
        } else if (pathname === '/api/auth/me' && method === 'GET') {
          const session = sessionSecret
            ? await verifySessionCookie(request.headers.get('cookie'), sessionSecret)
            : null;
          response = jsonResponse({
            authenticated: Boolean(session),
            ...(session ? { user: { email: session.email, name: session.name } } : {}),
            googleAuthConfigured,
            ...(googleAuthConfigured ? { googleClientId } : {}),
          });
        } else if (pathname === '/api/auth/google' && method === 'POST') {
          if (!googleAuthConfigured) {
            response = jsonResponse(
              { error: 'Google Sign-In is not configured on this server.' },
              { status: 503 },
            );
          } else if (!sessionSecret) {
            response = jsonResponse(
              { error: 'Session secret is not configured on this server.' },
              { status: 503 },
            );
          } else {
            let body: { credential?: unknown } | null = null;
            try {
              body = (await request.json()) as { credential?: unknown };
            } catch {
              body = null;
            }
            const credential =
              body && typeof body.credential === 'string' ? body.credential.trim() : '';
            if (!credential) {
              response = jsonResponse({ error: 'Missing Google credential.' }, { status: 400 });
            } else {
              let verified;
              try {
                verified = await verifyGoogle(credential, googleClientId);
              } catch {
                verified = null;
              }
              if (!verified) {
                response = jsonResponse(
                  { error: 'Invalid or expired Google credential.' },
                  { status: 401 },
                );
              } else {
                await upsertUser(env.DB, {
                  sub: verified.sub,
                  email: verified.email,
                  name: verified.name,
                });
                const setCookie = await createSessionCookie(
                  { sub: verified.sub, email: verified.email, name: verified.name },
                  sessionSecret,
                  { secure: isHttps },
                );
                response = jsonResponse(
                  {
                    authenticated: true,
                    user: { email: verified.email, name: verified.name },
                    googleAuthConfigured: true,
                    googleClientId,
                  },
                  {
                    status: 200,
                    headers: { 'Set-Cookie': setCookie },
                  },
                );
              }
            }
          }
        } else if (pathname === '/api/auth/logout' && method === 'POST') {
          response = jsonResponse(
            { ok: true, authenticated: false },
            {
              status: 200,
              headers: { 'Set-Cookie': createLogoutCookie({ secure: isHttps }) },
            },
          );
        } else if (pathname === '/api/sync' && method === 'GET') {
          const session = sessionSecret
            ? await verifySessionCookie(request.headers.get('cookie'), sessionSecret)
            : null;
          if (!session) {
            response = jsonResponse({ error: 'Unauthorized' }, { status: 401 });
          } else {
            const blob = await getUserSyncBlob(env.DB, session.sub);
            response = jsonResponse(blob);
          }
        } else if (pathname === '/api/sync' && method === 'PUT') {
          const session = sessionSecret
            ? await verifySessionCookie(request.headers.get('cookie'), sessionSecret)
            : null;
          if (!session) {
            response = jsonResponse({ error: 'Unauthorized' }, { status: 401 });
          } else {
            const contentLengthHeader = request.headers.get('content-length');
            const declaredLength = contentLengthHeader ? Number(contentLengthHeader) : NaN;
            if (Number.isFinite(declaredLength) && declaredLength > MAX_SYNC_PAYLOAD_BYTES) {
              response = jsonResponse(
                { error: 'Sync payload exceeds maximum size of 512 KB.' },
                { status: 413 },
              );
            } else {
              const rawBody = await request.text();
              const byteLength = new TextEncoder().encode(rawBody).byteLength;
              if (byteLength > MAX_SYNC_PAYLOAD_BYTES) {
                response = jsonResponse(
                  { error: 'Sync payload exceeds maximum size of 512 KB.' },
                  { status: 413 },
                );
              } else {
                let body: { state?: unknown } | null = null;
                try {
                  body = JSON.parse(rawBody) as { state?: unknown };
                } catch {
                  body = null;
                }
                if (
                  !body ||
                  typeof body !== 'object' ||
                  Array.isArray(body) ||
                  !isValidAppState(body.state)
                ) {
                  response = jsonResponse(
                    { error: 'Invalid AppState payload.' },
                    { status: 400 },
                  );
                } else {
                  const saved = await upsertUserSyncBlob(env.DB, session.sub, body.state);
                  response = jsonResponse(saved);
                }
              }
            }
          }
        } else {
          response = jsonResponse({ error: 'Not Found' }, { status: 404 });
        }
      } catch (err) {
        logApiEvent({
          level: 'error',
          method,
          path: pathname,
          status: 500,
          durationMs: Date.now() - startMs,
          error: err instanceof Error ? err.message : 'Unexpected worker error',
        });
        return jsonResponse({ error: 'Internal Server Error' }, { status: 500 });
      }

      logApiEvent({
        level: 'info',
        method,
        path: pathname,
        status: response.status,
        durationMs: Date.now() - startMs,
      });

      return response;
    },
  };
}

export default createWorkerHandler();
