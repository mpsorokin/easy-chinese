// Who is signed in on this device, and signing in and out. Learning progress is separate:
// it stays on the device whoever is signed in (sync.ts merges it with the account).
import { useSyncExternalStore } from 'react';
import { hasAccounts, loadSupabase, SESSION_KEY } from '@/shared/api/index.ts';
import { isChunkLoadError, isRecord, reloadOnce } from '@/shared/lib/index.ts';

export type Account = {
  id: string;
  email: string;
  createdAt: number; // 0 when unknown
};

export type SignInResult = 'ok' | 'credentials' | 'limit' | 'offline' | 'other';

function parseSession(raw: string | null): Account | undefined {
  if (!raw) return undefined;
  try {
    const session: unknown = JSON.parse(raw);
    if (!isRecord(session) || !isRecord(session.user)) return undefined;
    const { id, email, created_at } = session.user;
    if (typeof id !== 'string' || typeof email !== 'string') return undefined;
    const createdAt =
      typeof created_at === 'string' ? Date.parse(created_at) || 0 : 0;
    return { id, email, createdAt };
  } catch {
    return undefined;
  }
}

function readSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null; // storage is blocked
  }
}

let seen: string | null = null;
let account: Account | undefined;

// The same object until the stored session changes, as useSyncExternalStore needs.
export function getAccount(): Account | undefined {
  if (!hasAccounts) return undefined;
  const raw = readSession();
  if (raw !== seen) {
    seen = raw;
    account = parseSession(raw);
  }
  return account;
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

// Calls the listener after signing in or out, here or in another tab; it may also be called
// when nothing changed.
export function subscribeAccount(listener: () => void) {
  listeners.add(listener);
  // Signed in or out in another tab.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

// The signed-in account, or undefined for a guest. Works offline and makes no requests.
export const useAccount = () =>
  useSyncExternalStore(subscribeAccount, getAccount);

export async function signIn(
  email: string,
  password: string,
): Promise<SignInResult> {
  try {
    const supabase = await loadSupabase();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (!error) {
      notify();
      return 'ok';
    }
    if (error.code === 'invalid_credentials') return 'credentials';
    if (error.status === 429) return 'limit';
    // No answer, or the server itself is down (a paused project).
    return !error.status || error.status >= 500 ? 'offline' : 'other';
  } catch (error) {
    // Online, a missing chunk means a new version was deployed.
    if (isChunkLoadError(error) && navigator.onLine) reloadOnce();
    return 'offline';
  }
}

// Signs out this device only. Without a connection the server cannot be told, so the
// session is at least removed from here.
export async function signOut(): Promise<void> {
  try {
    const supabase = await loadSupabase();
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // The SDK did not load; the session is removed below.
  }
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage is blocked: nothing was kept.
  }
  notify();
}
