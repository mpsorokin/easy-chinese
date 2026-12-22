import { expect, it } from 'vitest';
import { calendarText } from './reminders.ts';

const home = 'https://example.org/easy-chinese/';
const now = new Date(2026, 11, 19, 19, 58, 15);
it('exports two local daily alerts starting at the next occurrence of each hour', () => {
  const events = calendarText(false, now, home);
  expect(events.match(/DTSTART:.+/g)).toEqual([
    'DTSTART:20261220T080000',
    'DTSTART:20261219T200000',
  ]);
  expect(events.match(/RRULE:FREQ=DAILY/g)).toHaveLength(2);
  expect(events.match(/TRIGGER:PT0S/g)).toHaveLength(2);
  expect(events).toContain('URL:' + home);
});
it('exports only one test five minutes from now even outside the daily window', () => {
  const events = calendarText(true, now, home);
  expect(events.match(/DTSTART:.+/g)).toEqual(['DTSTART:20261219T200315']);
  expect(events).not.toContain('RRULE');
  expect(events.match(/BEGIN:VALARM/g)).toHaveLength(1);
});
