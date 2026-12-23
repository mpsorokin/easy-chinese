// The period chosen in the calendar of the statistics. Days are dayKeys ("2026-12-23"),
// months their first seven characters ("2026-12"); weeks begin on Monday. Pure data.
import {
  formatDate,
  formatDateRange,
  formatMonth,
  localDate,
} from '@/shared/lib/index.ts';

export const PERIOD_MODES = ['day', 'week', 'month', 'range'] as const;
export type PeriodMode = (typeof PERIOD_MODES)[number];

export type PeriodState = {
  mode: PeriodMode;
  month: string; // the one the calendar shows
  from: string;
  to: string;
  // A range with its first day chosen: the next day chosen ends it.
  open?: true;
};

// Local noon of a day, safe across clock changes.
export const dayTime = (day: string) => new Date(`${day}T12:00`);

const addDays = (day: string, n: number) => {
  const date = dayTime(day);
  date.setDate(date.getDate() + n);
  return localDate(date);
};
const monthOf = (day: string) => day.slice(0, 7);
const weekday = (day: string) => (dayTime(day).getDay() + 6) % 7; // Monday 0 … Sunday 6

export function addMonths(month: string, n: number): string {
  const date = dayTime(`${month}-01`);
  date.setMonth(date.getMonth() + n);
  return monthOf(localDate(date));
}

const lastDay = (month: string) => addDays(`${addMonths(month, 1)}-01`, -1);

// The days of a month, and how many places of the first week come before them.
export function monthDays(month: string) {
  const first = `${month}-01`;
  return {
    offset: weekday(first),
    days: Array.from({ length: Number(lastDay(month).slice(8)) }, (_, i) =>
      addDays(first, i),
    ),
  };
}

const wholeMonth = (month: string): PeriodState => ({
  mode: 'month',
  month,
  from: `${month}-01`,
  to: lastDay(month),
});
const wholeWeek = (day: string, month: string): PeriodState => {
  const from = addDays(day, -weekday(day));
  return { mode: 'week', month, from, to: addDays(from, 6) };
};

export const startPeriod = (today: string) => wholeMonth(monthOf(today));

// A day tapped in the calendar. In a month it opens the day.
export function chooseDay(state: PeriodState, day: string): PeriodState {
  const { month, mode } = state;
  if (mode === 'week') return wholeWeek(day, month);
  if (mode !== 'range') return { mode: 'day', month, from: day, to: day };
  if (!state.open) return { mode, month, from: day, to: day, open: true };
  const [from = day, to = day] = [state.from, day].sort();
  return { mode, month, from, to };
}

export function chooseMode(
  state: PeriodState,
  mode: PeriodMode,
  today: string,
): PeriodState {
  const { month } = state;
  if (mode === 'month') return wholeMonth(month);
  if (mode === 'range') {
    const { from, to } = state;
    return { mode, month, from, to: to > today && from <= today ? today : to };
  }
  // The day to go on from: the last of the period, but not in the future or another month.
  const last = [state.to, today, lastDay(month)].sort()[0]!;
  const day = last < `${month}-01` ? `${month}-01` : last;
  return mode === 'week'
    ? wholeWeek(day, month)
    : { mode, month, from: day, to: day };
}

// Another month in the calendar; the period moves along only when it is a month.
export const showMonth = (state: PeriodState, month: string): PeriodState =>
  state.mode === 'month' ? wholeMonth(month) : { ...state, month };

export const inPeriod = (
  { from, to }: Pick<PeriodState, 'from' | 'to'>,
  day: string,
) => from <= day && day <= to;

// "December 2026", "23 Dec 2026", "21–27 Dec 2026".
export const periodLabel = ({ mode, from, to }: PeriodState): string =>
  mode === 'month'
    ? formatMonth(dayTime(from))
    : from === to
      ? formatDate(dayTime(from))
      : formatDateRange(dayTime(from), dayTime(to));
