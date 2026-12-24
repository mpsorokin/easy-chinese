import { describe, expect, it } from 'vitest';
import { GRAMMAR_UNITS, unitSessions } from '@/entities/grammar/index.ts';
import {
  emptyProgress,
  practiceKey,
  type Progress,
} from '@/entities/practice/index.ts';
import { isRoundOpen, nextStep, unitProgress } from './unitProgress.ts';

const unit = GRAMMAR_UNITS[0]!;
const KNOWN = 20;
const key = (session: string, part = 1) => practiceKey(unit.id, session, part);
const withStars = (grammarPractice: Record<string, number>): Progress => ({
  ...emptyProgress(),
  grammarPractice,
});
const text = (score?: number) => ({
  'unit-1:w-abcd1234': {
    id: 'unit-1:w-abcd1234',
    unit: unit.id,
    text: '我看书。',
    at: 1,
    assessments:
      score === undefined
        ? []
        : [
            {
              at: 2,
              scores: {
                task: score,
                grammar: score,
                wordOrder: score,
                vocabulary: score,
                coherence: score,
              },
              errors: [],
              correctedText: '我看书。',
              summary: '',
            },
          ],
  },
});
const all = (stars: number) =>
  Object.fromEntries(
    unitSessions(unit)
      .filter(({ session }) => session !== 'boss')
      .map(({ session, part }) => [key(session, part), stars]),
  );

describe('unitProgress', () => {
  it('opens the words at once and the exercises after them', () => {
    const fresh = unitProgress(unit, emptyProgress(), {}, KNOWN);
    expect(fresh.open).toBe(false);
    expect(isRoundOpen(fresh, 'words')).toBe(true);
    for (const session of ['phrases', 'partners', 'clock'] as const)
      expect(isRoundOpen(fresh, session)).toBe(true);
    expect(isRoundOpen(fresh, 'swap')).toBe(false);
    expect(nextStep(fresh)).toMatchObject({ round: { session: 'words' } });

    const weak = withStars({ [key('words')]: 2, [key('words', 2)]: 5 });
    expect(unitProgress(unit, weak, {}, KNOWN).open).toBe(false);
    const words = withStars({ [key('words')]: 3 });
    expect(unitProgress(unit, words, {}, KNOWN).open).toBe(true);
    expect(unitProgress(unit, words, {}, KNOWN - 1).open).toBe(false);
  });

  it('opens the exercises of a unit without the units before it', () => {
    const next = GRAMMAR_UNITS[1]!;
    const words = withStars({ [practiceKey(next.id, 'words', 1)]: 3 });
    expect(unitProgress(next, words, {}, 30).open).toBe(true);
    expect(unitProgress(next, words, {}, 29).open).toBe(false);
    expect(unitProgress(next, emptyProgress(), {}, 30).open).toBe(false);
  });

  it('opens the boss after every round and a text handed in', () => {
    const done = withStars(all(3));
    expect(unitProgress(unit, done, {}, KNOWN).bossOpen).toBe(false);
    expect(nextStep(unitProgress(unit, done, {}, KNOWN))).toEqual({
      kind: 'writing',
    });
    const ready = unitProgress(unit, done, text(), KNOWN);
    expect(ready.bossOpen).toBe(true);
    expect(nextStep(ready)).toMatchObject({ round: { session: 'boss' } });
    const weak = withStars({ ...all(3), [key('grow')]: 2 });
    expect(unitProgress(unit, weak, text(), KNOWN).bossOpen).toBe(false);
    expect(nextStep(unitProgress(unit, weak, text(), KNOWN))).toMatchObject({
      round: { session: 'grow' },
    });
  });

  it('is complete only with a text that has passed', () => {
    const rounds = withStars({ ...all(4), [key('boss')]: 4 });
    const step = (score?: number) =>
      nextStep(unitProgress(unit, rounds, text(score), KNOWN));
    expect(step()).toMatchObject({ kind: 'assess' });
    expect(step(2)).toMatchObject({ kind: 'rewrite' });
    expect(step(3)).toBeUndefined();
  });

  it('waits only for mistakes the unit still has', () => {
    const progress: Progress = {
      ...emptyProgress(),
      mistakes: {
        'grammar:unit-1:凌晨': { at: 1 },
        'grammar:unit-1:明天': { at: 2 },
        'grammar:unit-1:swap-1': { at: 3 },
      },
    };
    expect(unitProgress(unit, progress, {}, KNOWN).mistakes).toEqual([
      '明天',
      'swap-1',
    ]);
  });

  it('gives gold for the rounds and platinum for the text too', () => {
    const rounds = withStars({ ...all(4), [key('boss')]: 4 });
    const medal = (score?: number) =>
      unitProgress(unit, rounds, text(score), KNOWN).medal.medal;
    expect(medal()).toBe('gold');
    expect(medal(2)).toBe('gold');
    expect(medal(3)).toBe('platinum');
    expect(
      unitProgress(unit, withStars(all(5)), text(5), KNOWN).medal.medal,
    ).toBeUndefined();
  });
});
