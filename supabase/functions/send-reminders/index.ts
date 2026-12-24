// Sends the practice reminders that are due (supabase/migrations/*_reminders.sql and
// *_word_checks.sql decide which). Runs on Supabase Edge Functions (Deno), called by the database's cron job.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

type Reminder = {
  endpoint: string;
  p256dh: string;
  auth: string;
  kind: 'daily' | 'checks' | 'test';
};

function env(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const vapidDetails = {
  subject: env('VAPID_SUBJECT'),
  publicKey: env('VITE_VAPID_PUBLIC_KEY'),
  privateKey: env('VAPID_PRIVATE_KEY'),
};
const { default: secretKey } = JSON.parse(env('SUPABASE_SECRET_KEYS')) as {
  default: string;
};
const db = createClient(env('SUPABASE_URL'), secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function send({ endpoint, p256dh, auth, kind }: Reminder) {
  // The service worker (public/reminders.js) has the text of each kind.
  const request = webpush.generateRequestDetails(
    { endpoint, keys: { p256dh, auth } },
    JSON.stringify({ kind }),
    { vapidDetails, TTL: 600, urgency: 'high' },
  );
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: request.headers,
    body: request.body,
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  await response.body?.cancel();
  if (response.status === 404 || response.status === 410) {
    // The app was removed or notifications were turned off.
    const { error } = await db
      .from('push_devices')
      .delete()
      .eq('endpoint', endpoint);
    if (error) throw new Error(error.message);
  } else if (!response.ok) {
    throw new Error(`Push rejected: ${response.status}`);
  }
}

Deno.serve(async () => {
  const { data, error } = await db.rpc('claim_due_reminders');
  if (error) {
    console.error('Could not read the due reminders:', error.message);
    return new Response(null, { status: 500 });
  }
  const results = await Promise.allSettled((data as Reminder[]).map(send));
  // The address of a device is a secret, so only the reason is logged.
  for (const result of results)
    if (result.status === 'rejected') console.error(String(result.reason));
  return new Response(null, { status: 204 });
});
