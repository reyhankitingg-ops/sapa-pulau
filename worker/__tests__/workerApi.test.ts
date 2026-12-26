import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createWorkerHandler, type Env } from '../index';
import {
  clearJwksCache,
  createSessionCookie,
  verifyGoogleIdToken,
  verifySessionCookie,
} from '../auth';
import { syncStateWithCloud } from '../../src/storage/cloudflareSyncAdapter';
import {
  addChildProfile,
  completeLevel,
  createInitialAppState,
} from '../../src/storage/progressLogic';
import {
  STORAGE_KEY,
  hasPendingSync,
  loadLocalState,
  markPendingSync,
} from '../../src/storage/localStorageAdapter';
import type { AppState } from '../../src/types/game';

interface MockDbStore {
  users: Map<string, { id: string; email: string; name: string; created_at: string; updated_at: string }>;
  syncBlobs: Map<string, { user_id: string; state_json: string; updated_at: string }>;
}

function createMockD1(): { db: Env['DB']; store: MockDbStore } {
  const store: MockDbStore = {
    users: new Map(),
    syncBlobs: new Map(),
  };

  const db = {
    prepare(query: string) {
      let boundArgs: unknown[] = [];
      const stmt = {
        bind(...args: unknown[]) {
          boundArgs = args;
          return stmt;
        },
        async run() {
          const normalized = query.replace(/\s+/g, ' ').trim().toUpperCase();
          if (normalized.startsWith('INSERT INTO USERS')) {
            const [id, email, name, createdAt, updatedAt] = boundArgs as string[];
            store.users.set(id, {
              id,
              email,
              name,
              created_at: createdAt,
              updated_at: updatedAt,
            });
            return { success: true };
          }
          if (normalized.startsWith('INSERT INTO SYNC_BLOBS')) {
            const [userId, stateJson, updatedAt] = boundArgs as string[];
            store.syncBlobs.set(userId, {
              user_id: userId,
              state_json: stateJson,
              updated_at: updatedAt,
            });
            return { success: true };
          }
          return { success: true };
        },
        async first<T = unknown>() {
          const normalized = query.replace(/\s+/g, ' ').trim().toUpperCase();
          if (normalized.includes('FROM SYNC_BLOBS')) {
            const [userId] = boundArgs as string[];
            return (store.syncBlobs.get(userId) ?? null) as T | null;
          }
          if (normalized.includes('FROM USERS')) {
            const [userId] = boundArgs as string[];
            return (store.users.get(userId) ?? null) as T | null;
          }
          return null;
        },
      };
      return stmt;
    },
  } as unknown as Env['DB'];

  return { db, store };
}

function createMockEnv(overrides: Partial<Env> = {}): { env: Env; store: MockDbStore } {
  const { db, store } = createMockD1();
  const assets = {
    fetch: vi.fn(async () => new Response('<html>SPA</html>', { status: 200 })),
  } as unknown as Env['ASSETS'];

  return {
    env: {
      ASSETS: assets,
      DB: db,
      SESSION_SECRET: 'test-hmac-secret-for-sapa-pulau-2026',
      ...overrides,
    },
    store,
  };
}

function makeSampleState(childName: string, levelToComplete: number): AppState {
  let state = createInitialAppState('2026-12-25T10:00:00.000Z');
  state = addChildProfile(state, {
    id: 'child-1',
    name: childName,
    avatarId: 'orangutan',
    ageTier: '3-4',
  });
  state = completeLevel(state, 'child-1', '3-4', 1, levelToComplete).nextState;
  return state;
}

describe('Task 11 Review Focus #4: Cloudflare Worker API, Auth Cookies & Offline-First Sync', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('GET /api/health returns { ok: true, googleAuthConfigured: false } when GOOGLE_CLIENT_ID is unset', async () => {
    const handler = createWorkerHandler();
    const { env } = createMockEnv({ GOOGLE_CLIENT_ID: undefined });

    const res = await handler.fetch(new Request('https://sapa-pulau.example/api/health'), env);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      service: string;
      googleAuthConfigured: boolean;
    };
    expect(body).toEqual({
      ok: true,
      service: 'sapa-pulau',
      googleAuthConfigured: false,
    });
  });

  it('returns 401 for unauthenticated GET /api/sync and PUT /api/sync', async () => {
    const handler = createWorkerHandler();
    const { env } = createMockEnv();

    const getRes = await handler.fetch(new Request('https://sapa-pulau.example/api/sync'), env);
    expect(getRes.status).toBe(401);

    const putRes = await handler.fetch(
      new Request('https://sapa-pulau.example/api/sync', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: makeSampleState('Bima', 1) }),
      }),
      env,
    );
    expect(putRes.status).toBe(401);
  });

  it('creates and verifies real HMAC-SHA256 session cookies and rejects tampered cookies', async () => {
    const secret = 'unit-test-session-secret-key';
    const setCookie = await createSessionCookie(
      { sub: 'google-sub-123', email: 'ibu@example.com', name: 'Ibu Sari' },
      secret,
      { secure: true },
    );

    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Secure');

    const cookiePair = setCookie.split(';')[0];
    const verified = await verifySessionCookie(cookiePair, secret);
    expect(verified).toEqual({
      sub: 'google-sub-123',
      email: 'ibu@example.com',
      name: 'Ibu Sari',
    });

    // Tampered signature must fail verification
    const tampered = `${cookiePair.slice(0, -4)}AAAA`;
    expect(await verifySessionCookie(tampered, secret)).toBeNull();
  });

  it('authenticates via POST /api/auth/google (injectable verifier) and allows PUT /api/sync -> GET /api/sync round-trip via D1', async () => {
    const mockVerifier = vi.fn().mockResolvedValue({
      sub: 'google-user-42',
      email: 'orangtua@nusantara.id',
      name: 'Bapak Adi',
    });
    const handler = createWorkerHandler({ verifyGoogleToken: mockVerifier });
    const { env, store } = createMockEnv({
      GOOGLE_CLIENT_ID: 'mock-google-client-id.apps.googleusercontent.com',
    });

    // Sign in with Google ID token
    const authRes = await handler.fetch(
      new Request('https://sapa-pulau.example/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: 'fake-google-id-token' }),
      }),
      env,
    );
    expect(authRes.status).toBe(200);
    expect(mockVerifier).toHaveBeenCalledWith(
      'fake-google-id-token',
      'mock-google-client-id.apps.googleusercontent.com',
    );
    expect(store.users.get('google-user-42')?.email).toBe('orangtua@nusantara.id');

    const setCookie = authRes.headers.get('set-cookie');
    expect(setCookie).toBeTruthy();
    const cookieHeader = setCookie!.split(';')[0];

    // Verify /api/auth/me recognizes the cookie
    const meRes = await handler.fetch(
      new Request('https://sapa-pulau.example/api/auth/me', {
        headers: { Cookie: cookieHeader },
      }),
      env,
    );
    expect(meRes.status).toBe(200);
    expect(await meRes.json()).toMatchObject({
      authenticated: true,
      googleAuthConfigured: true,
      user: { email: 'orangtua@nusantara.id', name: 'Bapak Adi' },
    });

    // PUT /api/sync saves state to D1
    const sampleState = makeSampleState('Bima', 2);
    const putRes = await handler.fetch(
      new Request('https://sapa-pulau.example/api/sync', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeader,
        },
        body: JSON.stringify({ state: sampleState }),
      }),
      env,
    );
    expect(putRes.status).toBe(200);
    const putBody = (await putRes.json()) as { ok: boolean; updatedAt: string };
    expect(putBody.ok).toBe(true);
    expect(typeof putBody.updatedAt).toBe('string');

    // GET /api/sync retrieves the exact state back from D1
    const getRes = await handler.fetch(
      new Request('https://sapa-pulau.example/api/sync', {
        headers: { Cookie: cookieHeader },
      }),
      env,
    );
    expect(getRes.status).toBe(200);
    const getBody = (await getRes.json()) as { state: AppState; updatedAt: string };
    expect(getBody.state.profiles[0].name).toBe('Bima');
    expect(getBody.state.progressByTier['child-1:3-4'].completedLevels['1']).toEqual([2]);
  });

  it('syncStateWithCloud merges cloud + offline local progress via mergeAppStates, pushes merged state, and clears pending sync flag', async () => {
    const localState = makeSampleState('Bima', 1);
    const cloudState = makeSampleState('Bima', 3);
    markPendingSync(true);
    expect(hasPendingSync()).toBe(true);

    let pushedPayload: { state: AppState } | null = null;
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (!init?.method || init.method === 'GET') {
        return new Response(
          JSON.stringify({ state: cloudState, updatedAt: cloudState.updatedAt }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (init.method === 'PUT') {
        pushedPayload = JSON.parse(String(init.body)) as { state: AppState };
        return new Response(
          JSON.stringify({ ok: true, updatedAt: new Date().toISOString() }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('Not Found', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await syncStateWithCloud(localState);

    expect(result.synced).toBe(true);
    expect(result.merged.progressByTier['child-1:3-4'].completedLevels['1']).toEqual([1, 3]);
    expect(pushedPayload).not.toBeNull();
    expect(pushedPayload!.state.progressByTier['child-1:3-4'].completedLevels['1']).toEqual([1, 3]);
    expect(hasPendingSync()).toBe(false);
  });

  it('syncStateWithCloud returns { merged: localState, synced: false } without throwing when offline', async () => {
    const localState = makeSampleState('Bima', 1);
    markPendingSync(true);

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const result = await syncStateWithCloud(localState);
    expect(result).toEqual({ merged: localState, synced: false });
    expect(hasPendingSync()).toBe(true);
  });

  it('Important Finding #2: POST /api/auth/google returns 500 (not 401) with structured error log when D1 upsertUser fails', async () => {
    const mockVerifier = vi.fn().mockResolvedValue({
      sub: 'google-user-err',
      email: 'ibu@nusantara.id',
      name: 'Ibu Dewi',
    });
    const handler = createWorkerHandler({ verifyGoogleToken: mockVerifier });
    const { env } = createMockEnv({
      GOOGLE_CLIENT_ID: 'mock-google-client-id.apps.googleusercontent.com',
    });

    // Inject failing D1 DB
    env.DB = {
      prepare() {
        const stmt = {
          bind() {
            return stmt;
          },
          async run() {
            throw new Error('D1 storage write failure');
          },
        };
        return stmt;
      },
    } as unknown as Env['DB'];

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    const res = await handler.fetch(
      new Request('https://sapa-pulau.example/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: 'valid-token' }),
      }),
      env,
    );

    expect(res.status).toBe(500);
    const loggedError = logSpy.mock.calls.some(([msg]) => {
      try {
        const parsed = JSON.parse(String(msg)) as { level?: string; status?: number; error?: string };
        return (
          parsed.level === 'error' &&
          parsed.status === 500 &&
          parsed.error?.includes('D1 storage write failure')
        );
      } catch {
        return false;
      }
    });
    expect(loggedError).toBe(true);
  });

  it('Important Finding #3: verifyGoogleIdToken verifies real Web Crypto RS256 signatures, enforces aud/exp/email_verified, and refreshes JWKS on kid rotation', async () => {
    clearJwksCache();
    const encoder = new TextEncoder();
    const toBase64Url = (bytes: Uint8Array): string => {
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    };
    const encodeJson = (obj: unknown): string => toBase64Url(encoder.encode(JSON.stringify(obj)));

    const keyPair1 = await crypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify'],
    );
    const keyPair2 = await crypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify'],
    );

    const jwk1 = { ...(await crypto.subtle.exportKey('jwk', keyPair1.publicKey)), kid: 'kid-1', alg: 'RS256', use: 'sig' };
    const jwk2 = { ...(await crypto.subtle.exportKey('jwk', keyPair2.publicKey)), kid: 'kid-2', alg: 'RS256', use: 'sig' };

    const signJwt = async (
      privateKey: CryptoKey,
      kid: string,
      payload: Record<string, unknown>,
    ): Promise<string> => {
      const headerB64 = encodeJson({ alg: 'RS256', typ: 'JWT', kid });
      const payloadB64 = encodeJson(payload);
      const sigBuffer = await crypto.subtle.sign(
        'RSASSA-PKCS1-v1_5',
        privateKey,
        encoder.encode(`${headerB64}.${payloadB64}`),
      );
      return `${headerB64}.${payloadB64}.${toBase64Url(new Uint8Array(sigBuffer))}`;
    };

    const clientId = 'sapa-pulau-test-client.apps.googleusercontent.com';
    const nowSeconds = 1_800_000_000;

    let jwksFetchCount = 0;
    const mockFetcher = vi.fn(async () => {
      jwksFetchCount += 1;
      // First fetch only has kid-1; second fetch (triggered on kid-2 cache miss) includes kid-2
      const keys = jwksFetchCount === 1 ? [jwk1] : [jwk1, jwk2];
      return new Response(JSON.stringify({ keys }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    // 1. Valid token signed by kid-1
    const validToken = await signJwt(keyPair1.privateKey, 'kid-1', {
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-rsa-1',
      email: 'parent@sapa-pulau.id',
      email_verified: true,
      name: 'Bunda Rini',
      exp: nowSeconds + 3600,
    });
    const verified1 = await verifyGoogleIdToken(validToken, clientId, {
      fetcher: mockFetcher as unknown as typeof fetch,
      nowSeconds,
    });
    expect(verified1).toMatchObject({
      sub: 'sub-rsa-1',
      email: 'parent@sapa-pulau.id',
      name: 'Bunda Rini',
    });
    expect(jwksFetchCount).toBe(1);

    // 2. Wrong audience rejected
    const wrongAudToken = await signJwt(keyPair1.privateKey, 'kid-1', {
      iss: 'https://accounts.google.com',
      aud: 'different-client-id',
      sub: 'sub-rsa-1',
      email: 'parent@sapa-pulau.id',
      email_verified: true,
      exp: nowSeconds + 3600,
    });
    await expect(
      verifyGoogleIdToken(wrongAudToken, clientId, {
        fetcher: mockFetcher as unknown as typeof fetch,
        nowSeconds,
      }),
    ).rejects.toThrow(/audience/i);

    // 3. Expired token rejected
    const expiredToken = await signJwt(keyPair1.privateKey, 'kid-1', {
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-rsa-1',
      email: 'parent@sapa-pulau.id',
      email_verified: true,
      exp: nowSeconds - 10,
    });
    await expect(
      verifyGoogleIdToken(expiredToken, clientId, {
        fetcher: mockFetcher as unknown as typeof fetch,
        nowSeconds,
      }),
    ).rejects.toThrow(/expired/i);

    // 4. Unverified email rejected
    const unverifiedEmailToken = await signJwt(keyPair1.privateKey, 'kid-1', {
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-rsa-1',
      email: 'parent@sapa-pulau.id',
      email_verified: false,
      exp: nowSeconds + 3600,
    });
    await expect(
      verifyGoogleIdToken(unverifiedEmailToken, clientId, {
        fetcher: mockFetcher as unknown as typeof fetch,
        nowSeconds,
      }),
    ).rejects.toThrow(/verified/i);

    // 5. Bad signature rejected (valid payload signed with key2 but header claims kid-1)
    const badSigToken = await signJwt(keyPair2.privateKey, 'kid-1', {
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-rsa-1',
      email: 'parent@sapa-pulau.id',
      email_verified: true,
      exp: nowSeconds + 3600,
    });
    await expect(
      verifyGoogleIdToken(badSigToken, clientId, {
        fetcher: mockFetcher as unknown as typeof fetch,
        nowSeconds,
      }),
    ).rejects.toThrow(/signature/i);
    // Still used cached JWKS for kid-1
    expect(jwksFetchCount).toBe(1);

    // 6. Rotated kid-2 triggers ONE cache-bypassing re-fetch and verifies cleanly
    const rotatedToken = await signJwt(keyPair2.privateKey, 'kid-2', {
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-rsa-2',
      email: 'ayah@sapa-pulau.id',
      email_verified: true,
      name: 'Ayah Budi',
      exp: nowSeconds + 3600,
    });
    const verified2 = await verifyGoogleIdToken(rotatedToken, clientId, {
      fetcher: mockFetcher as unknown as typeof fetch,
      nowSeconds,
    });
    expect(verified2).toMatchObject({
      sub: 'sub-rsa-2',
      email: 'ayah@sapa-pulau.id',
      name: 'Ayah Budi',
    });
    expect(jwksFetchCount).toBe(2);
  });

  it('Final Fix #5: reports googleAuthConfigured: false when GOOGLE_CLIENT_ID is set without SESSION_SECRET', async () => {
    const handler = createWorkerHandler();
    const { env } = createMockEnv({
      GOOGLE_CLIENT_ID: 'configured-client.apps.googleusercontent.com',
      SESSION_SECRET: '',
    });

    const healthRes = await handler.fetch(
      new Request('https://sapa-pulau.example/api/health'),
      env,
    );
    expect(healthRes.status).toBe(200);
    expect(await healthRes.json()).toMatchObject({
      ok: true,
      googleAuthConfigured: false,
    });

    const meRes = await handler.fetch(
      new Request('https://sapa-pulau.example/api/auth/me'),
      env,
    );
    expect(meRes.status).toBe(200);
    const meBody = (await meRes.json()) as {
      authenticated: boolean;
      googleAuthConfigured: boolean;
      googleClientId?: string;
    };
    expect(meBody.authenticated).toBe(false);
    expect(meBody.googleAuthConfigured).toBe(false);
    expect(meBody.googleClientId).toBeUndefined();
  });

  it('Final Fix #5: PUT /api/sync rejects payloads > 512 KB with 413 and rejects array progressByTier with 400 (and loadLocalState rejects arrays)', async () => {
    const handler = createWorkerHandler();
    const { env } = createMockEnv();
    const setCookie = await createSessionCookie(
      { sub: 'google-user-cap', email: 'parent@example.com', name: 'Parent' },
      env.SESSION_SECRET!,
      { secure: true },
    );
    const cookieHeader = setCookie.split(';')[0];

    // 1. Oversized payload (> 512 KB) returns 413 Payload Too Large
    const oversizedPadding = 'x'.repeat(512 * 1024 + 256);
    const oversizedState = {
      ...makeSampleState('Bima', 1),
      updatedAt: oversizedPadding,
    };
    const res413 = await handler.fetch(
      new Request('https://sapa-pulau.example/api/sync', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeader,
        },
        body: JSON.stringify({ state: oversizedState }),
      }),
      env,
    );
    expect(res413.status).toBe(413);

    // 2. Array progressByTier returns 400 Bad Request
    const invalidArrayState = {
      ...makeSampleState('Bima', 1),
      progressByTier: [],
    };
    const res400 = await handler.fetch(
      new Request('https://sapa-pulau.example/api/sync', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeader,
        },
        body: JSON.stringify({ state: invalidArrayState }),
      }),
      env,
    );
    expect(res400.status).toBe(400);

    // 3. loadLocalState sanitizes array progressByTier / dailyUsageByProfile / settings back to plain objects
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        profiles: [],
        activeProfileId: null,
        language: 'id',
        progressByTier: ['bad'],
        dailyUsageByProfile: ['bad'],
        settings: ['bad'],
        updatedAt: '2026-12-25T10:00:00.000Z',
      }),
    );
    const loaded = loadLocalState();
    expect(Array.isArray(loaded.progressByTier)).toBe(false);
    expect(loaded.progressByTier).toEqual({});
    expect(Array.isArray(loaded.dailyUsageByProfile)).toBe(false);
    expect(loaded.dailyUsageByProfile).toEqual({});
    expect(Array.isArray(loaded.settings)).toBe(false);
    expect(loaded.settings.audio).toEqual({ voice: true, bgm: true, sfx: true });
  });
});
