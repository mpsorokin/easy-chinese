import { signOut, syncUnsent } from '@/features/account/index.ts';
import { stopReminders } from '@/pages/user/account/model/reminders.ts';

// A connection that does not answer must not keep the learner logged in.
export const LAST_CALLS_MS = 6000;

// Logs out of this device. What needs the session goes first: the last progress is sent, and
// the reminders of this device stop.
export async function leave(): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, LAST_CALLS_MS);
  });
  await Promise.race([Promise.all([syncUnsent(), stopReminders()]), limit]);
  clearTimeout(timer);
  await signOut();
}
