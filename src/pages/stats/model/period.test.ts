import { expect, it } from 'vitest';
import {
  addMonths,
  chooseDay,
  chooseMode,
  monthDays,
  periodLabel,
  showMonth,
  startPeriod,
} from '@/pages/stats/model/period.ts';

const TODAY = '2026-12-23'; // a Wednesday
const start = startPeriod(TODAY);

it('lays a month out from Monday', () => {
  expect(monthDays('2026-12')).toMatchObject({ offset: 1 }); // a Tuesday
  expect(monthDays('2026-12').days).toHaveLength(31);
  expect(monthDays('2028-02').days.at(-1)).toBe('2028-02-29');
  expect(monthDays('2026-11').offset).toBe(6); // a Sunday
  expect(addMonths('2026-12', 1)).toBe('2027-01');
  expect(addMonths('2027-01', -1)).toBe('2026-12');
});

it('starts with this month and opens the day tapped in it', () => {
  expect(start).toMatchObject({ from: '2026-12-01', to: '2026-12-31' });
  expect(chooseDay(start, '2026-12-05')).toMatchObject({
    mode: 'day',
    from: '2026-12-05',
    to: '2026-12-05',
  });
});

it('chooses whole weeks, across a month end too', () => {
  const week = chooseMode(start, 'week', TODAY);
  expect(week).toMatchObject({ from: '2026-12-21', to: '2026-12-27' });
  expect(chooseDay(week, '2026-12-01')).toMatchObject({
    mode: 'week',
    from: '2026-11-30',
    to: '2026-12-06',
  });
});

it('chooses a range by its two ends, in any order', () => {
  const range = chooseMode(start, 'range', TODAY);
  const open = chooseDay(range, '2026-12-20');
  expect(open).toMatchObject({ from: '2026-12-20', open: true });
  const done = chooseDay(open, '2026-12-10');
  expect(done).toEqual({
    mode: 'range',
    month: '2026-12',
    from: '2026-12-10',
    to: '2026-12-20',
  });
  // The next tap begins another one; the ends may lie in different months.
  const next = chooseDay(done, '2026-12-02');
  expect(chooseDay(showMonth(next, '2026-11'), '2026-11-28')).toMatchObject({
    from: '2026-11-28',
    to: '2026-12-02',
  });
});

it('moves the period with the calendar only when it is a month', () => {
  expect(showMonth(start, '2026-11')).toMatchObject({
    from: '2026-11-01',
    to: '2026-11-30',
  });
  const day = chooseDay(start, '2026-12-05');
  expect(showMonth(day, '2026-11')).toMatchObject({
    month: '2026-11',
    from: '2026-12-05',
  });
});

it('goes on from a day of the month shown that is not in the future', () => {
  expect(chooseMode(start, 'day', TODAY).from).toBe(TODAY);
  const november = showMonth(start, '2026-11');
  expect(chooseMode(november, 'day', TODAY).from).toBe('2026-11-30');
  const old = showMonth(chooseDay(november, '2026-11-03'), '2026-12');
  expect(chooseMode(old, 'day', TODAY).from).toBe('2026-12-01');
});

it('names the period', () => {
  expect(periodLabel(start)).toBe('December 2026');
  expect(periodLabel(chooseDay(start, TODAY))).toBe('23 Dec 2026');
  expect(periodLabel(chooseMode(start, 'week', TODAY))).toMatch(
    /^21\s?–\s?27 Dec 2026$/,
  );
});
