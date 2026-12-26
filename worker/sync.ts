import type { D1Database } from '@cloudflare/workers-types';
import type { AppState } from '../src/types/game';
import type { SessionUser } from './auth';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function isValidAppState(value: unknown): value is AppState {
  if (!isPlainObject(value)) return false;
  const candidate = value as Partial<AppState>;
  if (typeof candidate.version !== 'number') return false;
  if (!Array.isArray(candidate.profiles)) return false;
  if (candidate.language !== 'id' && candidate.language !== 'en') return false;
  if (!isPlainObject(candidate.progressByTier)) return false;
  if (!isPlainObject(candidate.dailyUsageByProfile)) {
    return false;
  }
  if (!isPlainObject(candidate.settings)) return false;
  if (typeof candidate.updatedAt !== 'string') return false;
  return true;
}

export async function upsertUser(db: D1Database, user: SessionUser): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO users (id, email, name, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         email = excluded.email,
         name = excluded.name,
         updated_at = excluded.updated_at`,
    )
    .bind(user.sub, user.email, user.name, now, now)
    .run();
}

export async function getUserSyncBlob(
  db: D1Database,
  userId: string,
): Promise<{ state: AppState | null; updatedAt: string | null }> {
  const row = await db
    .prepare('SELECT state_json, updated_at FROM sync_blobs WHERE user_id = ?')
    .bind(userId)
    .first<{ state_json: string; updated_at: string }>();

  if (!row) {
    return { state: null, updatedAt: null };
  }

  try {
    const parsed = JSON.parse(row.state_json) as unknown;
    if (!isValidAppState(parsed)) {
      return { state: null, updatedAt: row.updated_at ?? null };
    }
    return { state: parsed, updatedAt: row.updated_at };
  } catch {
    return { state: null, updatedAt: null };
  }
}

export async function upsertUserSyncBlob(
  db: D1Database,
  userId: string,
  state: AppState,
): Promise<{ ok: true; updatedAt: string }> {
  const updatedAt = new Date().toISOString();
  const stateJson = JSON.stringify(state);

  await db
    .prepare(
      `INSERT INTO sync_blobs (user_id, state_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         state_json = excluded.state_json,
         updated_at = excluded.updated_at`,
    )
    .bind(userId, stateJson, updatedAt)
    .run();

  return { ok: true, updatedAt };
}
