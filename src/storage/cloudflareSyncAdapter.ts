import type { AppState } from '../types/game';
import { mergeAppStates } from './progressLogic';
import { markPendingSync, saveLocalState } from './localStorageAdapter';

export interface CloudAuthStatus {
  authenticated: boolean;
  googleAuthConfigured: boolean;
  googleClientId?: string;
  user?: { email: string; name: string };
  offline?: boolean;
}

export async function getCloudAuthStatus(): Promise<CloudAuthStatus> {
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) {
      return {
        authenticated: false,
        googleAuthConfigured: false,
        offline: true,
      };
    }
    const data = (await res.json()) as Partial<CloudAuthStatus>;
    return {
      authenticated: Boolean(data.authenticated),
      googleAuthConfigured: Boolean(data.googleAuthConfigured),
      ...(typeof data.googleClientId === 'string'
        ? { googleClientId: data.googleClientId }
        : {}),
      ...(data.user && typeof data.user.email === 'string'
        ? {
            user: {
              email: data.user.email,
              name: typeof data.user.name === 'string' ? data.user.name : data.user.email,
            },
          }
        : {}),
      offline: false,
    };
  } catch {
    return {
      authenticated: false,
      googleAuthConfigured: false,
      offline: true,
    };
  }
}

export async function signInWithGoogleCredential(
  idToken: string,
): Promise<CloudAuthStatus> {
  try {
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: idToken }),
    });
    if (!res.ok) {
      return {
        authenticated: false,
        googleAuthConfigured: res.status !== 503,
        offline: false,
      };
    }
    const data = (await res.json()) as Partial<CloudAuthStatus>;
    return {
      authenticated: Boolean(data.authenticated),
      googleAuthConfigured: Boolean(data.googleAuthConfigured),
      ...(typeof data.googleClientId === 'string'
        ? { googleClientId: data.googleClientId }
        : {}),
      ...(data.user && typeof data.user.email === 'string'
        ? {
            user: {
              email: data.user.email,
              name: typeof data.user.name === 'string' ? data.user.name : data.user.email,
            },
          }
        : {}),
      offline: false,
    };
  } catch {
    return {
      authenticated: false,
      googleAuthConfigured: false,
      offline: true,
    };
  }
}

export async function signOutCloud(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Ignore offline sign-out errors gracefully
  }
}

export async function syncStateWithCloud(
  localState: AppState,
  options: { skipLocalWrite?: boolean } = {},
): Promise<{ merged: AppState; synced: boolean }> {
  try {
    const getRes = await fetch('/api/sync', {
      method: 'GET',
      credentials: 'include',
    });
    if (!getRes.ok) {
      return { merged: localState, synced: false };
    }

    const body = (await getRes.json()) as { state?: AppState | null };
    const cloudState = body?.state ?? null;
    const merged = cloudState ? mergeAppStates(localState, cloudState) : localState;

    const putRes = await fetch('/api/sync', {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: merged }),
    });
    if (!putRes.ok) {
      return { merged, synced: false };
    }

    if (!options.skipLocalWrite) {
      saveLocalState(merged);
      markPendingSync(false);
    }
    return { merged, synced: true };
  } catch {
    return { merged: localState, synced: false };
  }
}
