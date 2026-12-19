import { expect, it } from 'vitest';
import { calendarText } from './reminders.ts';

const home = 'https://example.org/easy-chinese/';
const now = new Date(2026, 11, 19, 19, 58, 15);
it('exports seven local daily alerts starting at the next occurrence of each hour', () => {
  const events = calendarText(false, now, home);
  expect(events.match(/DTSTART:.+/g)).toEqual([
    'DTSTART:20261220T080000',
    'DTSTART:20261220T100000',
    'DTSTART:20261220T120000',
    'DTSTART:20261220T140000',
    'DTSTART:20261220T160000',
    'DTSTART:20261220T180000',
    'DTSTART:20261219T200000',
  ]);
  expect(events.match(/RRULE:FREQ=DAILY/g)).toHaveLength(7);
  expect(events.match(/TRIGGER:PT0S/g)).toHaveLength(7);
  expect(events).toContain('URL:' + home);
});
it('exports only one test five minutes from now even outside the daily window', () => {
  const events = calendarText(true, now, home);
  expect(events.match(/DTSTART:.+/g)).toEqual(['DTSTART:20261219T200315']);
  expect(events).not.toContain('RRULE');
  expect(events.match(/BEGIN:VALARM/g)).toHaveLength(1);
});
