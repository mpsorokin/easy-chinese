import { reminderHours } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { isRecord } from '@/shared/lib/index.ts';

const url = import.meta.env.VITE_REMINDER_URL as string | undefined;
export const hasSender =
  !!url && import.meta.env.PROD && globalThis.isSecureContext;
export type ReminderState = { daily: boolean; testAt: number };
export type Action = 'status' | 'enable' | 'disable' | 'test';
const copy = t.reminders;

async function post(data: object) {
  const res = await fetch(url!, {
    method: 'POST',
    credentials: 'omit',
    signal: AbortSignal.timeout(12_000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(copy.offline);
  const result: unknown = await res.json();
  if (!isRecord(result)) throw new Error(copy.offline);
  return result;
}

export async function changeReminders(action: Action): Promise<ReminderState> {
  const off = { daily: false, testAt: 0 };
  if (
    !url ||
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
  if (!subscription) {
    if (action === 'status' || action === 'disable') return off;
    const { publicKey } = await post({ action: 'key' });
    if (typeof publicKey !== 'string') throw new Error(copy.offline);
    subscription = await manager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: publicKey,
    });
  }
  const { daily, testAt } = await post({
    action,
    endpoint: subscription.endpoint,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  if (typeof daily !== 'boolean' || typeof testAt !== 'number')
    throw new Error(copy.offline);
  return { daily, testAt };
}

// No server on static hosting. Floating calendar times follow the phone's clock.
const pad = (n: number) => String(n).padStart(2, '0');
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
      'SUMMARY:' + copy.calendarTitle,
      'URL:' + home,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:PT0S',
      'DESCRIPTION:' + copy.calendarBody,
      'END:VALARM',
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function saveCalendar(test: boolean) {
  const home = new URL(import.meta.env.BASE_URL, location.origin).href;
  const file = new Blob([calendarText(test, new Date(), home)], {
    type: 'text/calendar;charset=utf-8',
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = test ? 'easy-chinese-test.ics' : 'easy-chinese-daily.ics';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
