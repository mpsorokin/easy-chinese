import type { SupabaseClient } from '@supabase/supabase-js';
import { loadOptional } from '@/shared/lib/index.ts';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

// A build without the two addresses has no accounts and works on the device only.
export const hasAccounts = !!url && !!key;

// The localStorage key of the signed-in session. supabase-js writes it; the app reads it to
// know who is signed in without loading the SDK. Renaming it signs everyone out.
export const SESSION_KEY = 'easy-chinese-auth';

let client: SupabaseClient | undefined;

// The SDK is its own chunk, loaded only when an account is used: guests never download it,
// and the service worker leaves it out of the install (vite.config.ts). A sync loads it in
// the background, so without a connection it only fails, with no reload of the page.
export async function loadSupabase(): Promise<SupabaseClient> {
  if (!url || !key) throw new Error('Supabase is not configured');
  const createClient = await loadOptional(async () => {
    const sdk = await import('@supabase/supabase-js');
    return sdk.createClient;
  });
  client ??= createClient(url, key, {
    // Sign-in is by password only, so no session ever arrives in the address.
    auth: { storageKey: SESSION_KEY, detectSessionInUrl: false },
  });
  return client;
}
