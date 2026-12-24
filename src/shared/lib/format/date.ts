// "05", for clocks, dates and numbered lists.
export const pad = (n: number) => String(n).padStart(2, '0');

// The local calendar date, "YYYY-MM-DD". Not toISOString(), which gives the UTC date: a
// late-evening file in a time zone ahead of UTC would otherwise carry tomorrow's date.
export const localDate = (time: number | Date = Date.now()): string => {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Dates shown to the user, in the app's one language (English, day before month).
const LOCALE = 'en-GB';
const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const monthFormat = new Intl.DateTimeFormat(LOCALE, {
  month: 'long',
  year: 'numeric',
});
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'medium',
  timeStyle: 'short',
});
const dayFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const timeFormat = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short' });
const weekdayFormat = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' });

// "16 Dec 2026".
export const formatDate = (time: number | Date): string =>
  dateFormat.format(time);
// "December 2026".
export const formatMonth = (time: number | Date): string =>
  monthFormat.format(time);
// "16 Dec 2026, 14:05".
export const formatDateTime = (time: number | Date): string =>
  dateTimeFormat.format(time);
// "Wed, 16 Dec".
export const formatDay = (time: number | Date): string =>
  dayFormat.format(time);
// "14:05".
export const formatTime = (time: number | Date): string =>
  timeFormat.format(time);
// "14–20 Dec 2026"; one date when both are the same day.
export const formatDateRange = (
  from: number | Date,
  to: number | Date,
): string => dateFormat.formatRange(from, to);
// Minutes and seconds, "05:07"; an hour and more stays in minutes, "75:30".
export const formatDuration = (seconds: number): string =>
  `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
// The time left, in its two largest units: "3 d 4 h", "4 h 5 min", "1 min" at the least.
export function formatTimeLeft(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const hours = Math.floor(minutes / 60);
  const parts: [number, string][] =
    hours >= 24
      ? [
          [Math.floor(hours / 24), 'd'],
          [hours % 24, 'h'],
        ]
      : [
          [hours, 'h'],
          [minutes % 60, 'min'],
        ];
  return parts
    .filter(([n]) => n > 0)
    .map(([n, unit]) => `${n} ${unit}`)
    .join(' ');
}
// "Wed" for a "YYYY-MM-DD" day key (read at local noon, safe across DST changes).
export const formatWeekday = (day: string): string =>
  weekdayFormat.format(new Date(`${day}T12:00`));
