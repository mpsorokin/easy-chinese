import { hasAccounts, loadSupabase } from '@/shared/api/index.ts';
import { reminderHours } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { downloadFile, isRecord, pad } from '@/shared/lib/index.ts';

const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;
export const hasSender =
  hasAccounts &&
  !!vapidKey &&
  import.meta.env.PROD &&
  globalThis.isSecureContext;
export type ReminderState = { daily: boolean; testAt: number };
export type ReminderAction = 'status' | 'enable' | 'disable' | 'test';
const copy = t.reminders;

async function call(name: string, args: object): Promise<ReminderState> {
  const supabase = await loadSupabase();
  const result = await supabase
    .rpc(name, args)
    .abortSignal(AbortSignal.timeout(12_000));
  const state: unknown = result.data;
  if (result.error || !isRecord(state) || typeof state.daily !== 'boolean')
    throw new Error(copy.offline);
  const testAt =
    typeof state.testAt === 'string' ? Date.parse(state.testAt) || 0 : 0;
  return { daily: state.daily, testAt };
}

// A subscription made with another server key can never be sent to.
function madeWith(subscription: PushSubscription, key: string) {
  const used = subscription.options?.applicationServerKey;
  if (!used) return true;
  const base64 = btoa(String.fromCharCode(...new Uint8Array(used)));
  return (
    base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') === key
  );
}

// How the server knows this device.
const deviceOf = ({ endpoint }: PushSubscription) => ({
  p_endpoint: endpoint,
  p_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
});

export async function changeReminders(
  action: ReminderAction,
): Promise<ReminderState> {
  const off = { daily: false, testAt: 0 };
  if (
    !vapidKey ||
    !window.isSecureContext ||
    !('serviceWorker' in navigator) ||
    !('Notification' in window) ||
    !('PushManager' in window)
  ) {
    if (action === 'status') return off;
    throw new Error(copy.unsupported);
  }
  // Request permission in the tap handler, before awaiting SW registration or network.
  if (Notification.permission !== 'granted') {
    if (action === 'status') return off;
    const permission =
      Notification.permission === 'denied'
        ? 'denied'
        : await Notification.requestPermission();
    if (permission !== 'granted')
      throw new Error(permission === 'denied' ? copy.denied : copy.dismissed);
  }
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration?.active || !registration.pushManager) {
    if (action === 'status') return off;
    throw new Error(copy.unsupported);
  }
  const manager = registration.pushManager;
  let subscription = await manager.getSubscription();
  if (subscription && !madeWith(subscription, vapidKey)) {
    await subscription.unsubscribe();
    subscription = null;
  }
  if (!subscription) {
    if (action === 'status' || action === 'disable') return off;
    subscription = await manager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: vapidKey,
    });
  }
  const device = deviceOf(subscription);
  if (action === 'status') return call('reminder_state', device);
  if (action === 'disable') return call('disable_reminders', device);
  // The test goes to every device with reminders on, so it turns them on here too.
  const { p256dh, auth } = subscription.toJSON().keys ?? {};
  const state = await call('enable_reminders', {
    ...device,
    p_p256dh: p256dh,
    p_auth: auth,
  });
  return action === 'test' ? call('schedule_test_reminder', device) : state;
}

// For logging out, while the session is still there. Never fails: the subscription is removed
// from the browser even when the server cannot be told, so nothing can be delivered here. The
// server then drops the device itself at its next try to send.
export async function stopReminders(): Promise<void> {
  try {
    if (!('serviceWorker' in navigator)) return;
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager?.getSubscription();
    if (!subscription) return;
    if (navigator.onLine)
      await call('disable_reminders', deviceOf(subscription)).catch(() => {});
    await subscription.unsubscribe();
  } catch (error) {
    console.error('Reminders were not turned off:', error);
  }
}

// For a build without a sender. Floating calendar times follow the phone's clock.
const local = (d: Date) =>
  String(d.getFullYear()) +
  pad(d.getMonth() + 1) +
  pad(d.getDate()) +
  'T' +
  pad(d.getHours()) +
  pad(d.getMinutes()) +
  pad(d.getSeconds());

export function calendarText(test: boolean, now: Date, home: string) {
  const stamp = now.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z';
  const times = test
    ? [new Date(now.getTime() + 300_000)]
    : reminderHours.map((hour) => {
        const next = new Date(now);
        next.setHours(hour, 0, 0, 0);
        if (next <= now) next.setDate(next.getDate() + 1);
        return next;
      });
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Easy Chinese//Practice//EN',
    ...times.flatMap((time) => [
      'BEGIN:VEVENT',
      'UID:practice-' +
        (test ? stamp : String(time.getHours())) +
        '@easy-chinese',
      'DTSTAMP:' + stamp,
      'DTSTART:' + local(time),
      'DURATION:PT5M',
      ...(test ? [] : ['RRULE:FREQ=DAILY']),
      'TRANSP:TRANSPARENT',
      'SUMMARY:' + (test ? copy.testTitle : copy.calendarTitle),
      'URL:' + home,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:PT0S',
      'DESCRIPTION:' + (test ? copy.testTitle : copy.calendarBody),
      'END:VALARM',
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function saveCalendar(test: boolean) {
  const home = new URL(import.meta.env.BASE_URL, location.origin).href;
  downloadFile(
    calendarText(test, new Date(), home),
    'text/calendar;charset=utf-8',
    test ? 'easy-chinese-test.ics' : 'easy-chinese-daily.ics',
  );
}
