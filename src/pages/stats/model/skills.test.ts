import { expect, it } from 'vitest';
import {
  emptyProgress,
  type Activity,
  type RoundStore,
} from '@/entities/practice/index.ts';
import {
  skillPractice,
  skillStats,
  weakestSkill,
} from '@/pages/stats/model/skills.ts';

const round = (
  kind: RoundStore,
  key: string,
  right: number,
  total = 20,
): Activity => ({
  kind,
  key,
  right,
  total,
  stars: 3,
  id: key,
  day: '2026-12-23',
  at: 1,
});
const p = emptyProgress();

it('adds up each skill over classes, stories, lessons and radicals', () => {
  expect(
    skillStats([
      round('class', '3:zh-en:1', 18),
      round('exercise', '1:c3p2:meaning', 10),
      round('story', 'my-day:listen-zh:1', 5, 10),
      round('exercise', 'radical:yan:pinyin', 20),
      // Of no single skill.
      round('class', '3:write:1', 1),
      round('class', '3:mistakes:1', 1),
      round('exercise', '1:c3p2:words', 1),
      round('exercise', '1:c3:checkpoint', 1),
      round('exercise', '1:review', 1),
      { kind: 'day', id: 'd', day: '2026-12-22', at: 0, chars: 1, answers: 9 },
    ]),
  ).toEqual([
    { skill: 'reading', right: 28, total: 40, accuracy: 0.7 },
    { skill: 'listening', right: 5, total: 10 }, // too few to judge
    { skill: 'pronunciation', right: 20, total: 20, accuracy: 1 },
  ]);
});

it('calls a skill the weakest only when it can be compared and is not good', () => {
  const weakest = (...rounds: Activity[]) => weakestSkill(skillStats(rounds));
  const reading = (right: number, total?: number) =>
    round('class', '3:zh-en:1', right, total);
  const listening = (right: number, total?: number) =>
    round('class', '3:listen-en:1', right, total);
  expect(weakest(reading(18), listening(12))).toBe('listening');
  expect(weakest(listening(12))).toBeUndefined();
  expect(weakest(reading(18), listening(2, 10))).toBeUndefined();
  expect(weakest(reading(12), listening(12))).toBeUndefined();
  expect(weakest(reading(20), listening(19))).toBeUndefined();
});

it('practises the exercise whose latest round went worst', () => {
  const practice = (...rounds: Activity[]) =>
    skillPractice(rounds, 'listening', p)?.to;
  // The latest first: lesson 3 went badly once, and well since.
  expect(
    practice(
      round('class', '3:listen-en:1', 20),
      round('class', '4:listen-en:2', 15),
      round('class', '3:listen-en:1', 2),
      round('class', '4:zh-en:1', 1),
    ),
  ).toBe('/my-classes/4/practice/listen-en/2');
  expect(practice(round('exercise', 'radical:yan:listen', 9))).toBe(
    '/radicals/yan/quiz/listen',
  );
  expect(practice(round('exercise', '1:c3p2:listen', 9))).toBe(
    '/hsk/1/lessons/3/quiz/2/listen',
  );
  expect(practice(round('exercise', '1:3:listen', 9))).toBe(
    '/hsk/1/topics/3/listen',
  );
  expect(practice(round('story', 'my-day:listen-zh:1', 9))).toMatch(
    /^\/reading\/[\w-]+\/my-day\/practice\/listen-zh/,
  );
});

it('leaves out exercises that are no longer offered', () => {
  const practice = (kind: RoundStore, key: string) =>
    skillPractice([round(kind, key, 1)], 'listening', p);
  expect(practice('class', '3:listen-en:99')).toBeUndefined();
  expect(practice('class', '999:listen-en:1')).toBeUndefined();
  expect(practice('class', 'boss-4:listen-en:1')).toBeUndefined(); // not open
  expect(practice('story', 'gone:listen-en:1')).toBeUndefined();
  expect(practice('exercise', 'radical:gone:listen')).toBeUndefined();
});
