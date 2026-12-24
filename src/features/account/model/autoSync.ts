// Syncs by itself: soon after a finished round, a little later after single characters and
// words (more usually follow), and when the app is opened, shown again, hidden or back
// online. Answers inside a round send nothing. Guests make no requests and never load the SDK.
import { onFinished } from '@/entities/practice/index.ts';
import { wordStatusesValue } from '@/entities/vocabulary/index.ts';
import {
  getAccount,
  subscribeAccount,
} from '@/features/account/model/account.ts';
import {
  hasUnsent,
  lastSyncOf,
  syncNow,
} from '@/features/account/model/sync.ts';

export const ROUND_DELAY_MS = 2_000;
export const ITEM_DELAY_MS = 30_000;
export const ITEM_MAX_WAIT_MS = 2 * 60_000; // while items keep coming
export const RETRY_MS = [5_000, 30_000, 2 * 60_000] as const;
export const CHECK_EVERY_MS = 5 * 60_000; // how often to look for other devices' changes

// Returns a function that stops it.
export function startAutoSync(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let dueAt = 0; // when the timer fires
  let itemsSince: number | undefined; // the first item not sent yet
  let retries = 0;
  let user = getAccount()?.id;

  const plan = (delay: number, run: () => void) => {
    clearTimeout(timer);
    dueAt = Date.now() + delay;
    timer = setTimeout(() => {
      timer = undefined;
      run();
    }, delay);
  };

  // `pull` asks the server even when there is nothing to send.
  const run = async (pull: boolean) => {
    clearTimeout(timer);
    timer = undefined;
    itemsSince = undefined;
    // Offline, the `online` event brings it back.
    if (!getAccount() || !navigator.onLine || !(pull || hasUnsent())) return;
    const result = await syncNow();
    if (result !== 'offline') {
      retries = 0;
      return;
    }
    // Something newer is planned already, or the `online` event will do it.
    const delay = RETRY_MS[retries];
    if (timer !== undefined || delay === undefined || !navigator.onLine) return;
    retries++;
    plan(delay, () => void run(pull));
  };

  const afterRound = () => {
    if (!getAccount()) return;
    retries = 0;
    plan(ROUND_DELAY_MS, () => void run(false));
  };
  const afterItem = () => {
    if (!getAccount()) return;
    const now = Date.now();
    // A finished round is about to be sent: this goes with it.
    if (
      timer !== undefined &&
      itemsSince === undefined &&
      dueAt <= now + ITEM_DELAY_MS
    )
      return;
    itemsSince ??= now;
    retries = 0;
    plan(
      Math.max(0, Math.min(ITEM_DELAY_MS, itemsSince + ITEM_MAX_WAIT_MS - now)),
      () => void run(false),
    );
  };
  const check = () => {
    const account = getAccount();
    if (!account || !navigator.onLine) return;
    const last = lastSyncOf(account.id);
    const pull = last === undefined || Date.now() - last >= CHECK_EVERY_MS;
    retries = 0;
    void run(pull); // looks itself whether there is anything to send
  };

  const onVisibility = () => {
    if (document.visibilityState === 'visible') check();
    // The system may stop the app at any moment. What does not get through goes next time.
    else void run(false);
  };
  const onAccount = () => {
    const next = getAccount()?.id;
    if (next === user) return;
    user = next;
    check();
  };

  const stops = [
    onFinished((what) => (what === 'round' ? afterRound() : afterItem())),
    wordStatusesValue.subscribe(afterItem),
    subscribeAccount(onAccount),
  ];
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('online', check);
  if (getAccount()) plan(ROUND_DELAY_MS, check); // the first page loads before the SDK

  return () => {
    clearTimeout(timer);
    stops.forEach((stop) => stop());
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('online', check);
  };
}
