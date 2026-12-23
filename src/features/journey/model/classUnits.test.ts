import { describe, expect, it } from 'vitest';
import {
  classLessons,
  classTranslationQuestions,
  classTranslationWords,
} from '@/entities/class-lesson/index.ts';
import {
  emptyProgress,
  normalizeProgress,
  recordPractice,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import { placeClassJourney } from './classJourney.ts';
import {
  BOSS_STARS,
  classBosses,
  classUnit,
  lessonUnit,
  unitRounds,
} from './classUnits.ts';

const empty: Sessions = { quiz: {}, story: {} };
const [one, two, three] = classLessons;
if (!one || !two || !three) throw new Error('no class lessons');
const main = (stars: number) =>
  Object.fromEntries(
    [one, two]
      .flatMap((lesson) => unitRounds(lessonUnit(lesson)))
      .filter(({ mode }) => mode !== 'write')
      .map(({ key }) => [key, stars]),
  );
const [first] = classTranslationWords(one);
const last = classTranslationWords(two).at(-1)!;
const mistakes = {
  [`class:${two.id}:${last.w}`]: { at: 1 },
  [`class:${one.id}:${first!.w}`]: { at: 2, doneAt: 3 }, // worked through
  [`class:${three.id}:${classTranslationWords(three)[0]!.w}`]: { at: 1 },
};
const boss = (p: Partial<Progress>) =>
  classBosses({ ...emptyProgress(), ...p })[0]!;

describe('class bosses', () => {
  it('come after every second lesson, named by it', () => {
    expect(classBosses(emptyProgress()).map(({ id }) => id)).toEqual(
      classLessons.filter((_, i) => i % 2 === 1).map(({ id }) => `boss-${id}`),
    );
  });

  it('open once every exercise of both lessons but writing has three stars', () => {
    expect(boss({}).locked).toBe(true);
    const passed = main(BOSS_STARS);
    expect(boss({ classPractice: passed }).locked).toBe(false);
    for (const key of Object.keys(passed)) {
      const missing = { ...passed, [key]: BOSS_STARS - 1 };
      expect(boss({ classPractice: missing }).locked).toBe(true);
    }
  });

  it('hold the words missed in the two lessons, worked through or not, and no others', () => {
    expect(boss({}).words).toEqual([]);
    expect(boss({ mistakes }).words.map(({ w }) => w)).toEqual([
      first!.w,
      last.w,
    ]);
  });

  it('ask even a single word in every type of exercise', () => {
    const { words, pool, modes, parts } = boss({ mistakes });
    expect(parts).toEqual([words]);
    expect(modes).toEqual([
      'zh-en',
      'en-zh',
      'listen-zh',
      'listen-en',
      'write',
      'pronunciation',
    ]);
    expect(classTranslationQuestions([last], 'zh-en', pool)).toHaveLength(1);
  });

  it('never offer the meaning of a homophone as a wrong answer to listening', () => {
    const sound = (py: string) => py.toLowerCase().replace(/[\s'’]+/gu, '');
    for (const { pool } of classBosses(emptyProgress()))
      for (const word of pool!) {
        const [question, ...more] = classTranslationQuestions(
          [word],
          'listen-en',
          pool,
        );
        expect(more).toEqual([]);
        expect(question).toMatchObject({ item: word.w });
        expect(question!.options).toHaveLength(4);
        const same = pool!.filter(
          ({ w, py }) => w !== word.w && sound(py) === sound(word.py),
        );
        const wrong = question!.options.filter(
          (_, i) => i !== question!.answer,
        );
        for (const { en } of same) expect(wrong).not.toContain(en);
      }
  });

  it('keep their own stars and mistakes through a reload', () => {
    const p = recordPractice(
      {
        ...emptyProgress(),
        mistakes: { [`class:boss-${two.id}:${last.w}`]: { at: 5 } },
      },
      'class',
      `boss-${two.id}:zh-en:1`,
      4,
      { right: 4, total: 5 },
      9,
    );
    expect(normalizeProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
    // A mistake in the boss is not one in the lesson.
    expect(boss(p).words).toEqual([]);
  });

  it('join the journey after their lessons once open', () => {
    const locked = placeClassJourney({ ...emptyProgress(), mistakes }, empty);
    expect(locked.next?.owner).toBe(one.id);
    const open = placeClassJourney(
      { ...emptyProgress(), mistakes, classPractice: main(4) },
      empty,
    );
    expect(open.next).toMatchObject({
      owner: `boss-${two.id}`,
      place: `Boss ${two.id}`,
      href: `/my-classes/boss-${two.id}/practice/zh-en?from=journey`,
    });
    expect(open.total).toBe(locked.total + 5);
    // Nothing was missed: nothing to do, on to the next lesson.
    const clean = placeClassJourney(
      { ...emptyProgress(), classPractice: main(4) },
      empty,
    );
    expect(clean.next?.owner).toBe(three.id);
  });

  it('are found by their address', () => {
    expect(classUnit(`boss-${two.id}`, emptyProgress())?.name).toBe(
      `Boss ${two.id}`,
    );
    for (const id of ['boss-1', 'boss-999', 'boss', undefined])
      expect(classUnit(id, emptyProgress())).toBeUndefined();
  });
});
