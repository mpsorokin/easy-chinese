import { describe, expect, it } from 'vitest';
import { classLessons } from '@/entities/class-lesson/index.ts';
import type { ChoiceQuestion } from '@/entities/exercise/index.ts';
import { courseParts, COURSE_LESSONS } from '@/entities/course/index.ts';
import {
  courseLessonKey,
  DAY_MS,
  emptyProgress,
  practiceKey,
  SRS_DAYS,
  TOP_BOX,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import { GRAMMAR_UNITS } from '@/entities/grammar/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { lessonUnit } from '@/features/journey/index.ts';
import { storyUnit } from '@/features/story-practice/index.ts';
import { CLASS_WRITING } from '@/shared/config/index.ts';
import { earnedStatuses } from '@/app/earnedStatuses.ts';

const none: Sessions = { quiz: {}, story: {} };
const earned = (p: Partial<Progress>, sessions = none) =>
  earnedStatuses({ ...emptyProgress(), ...p }, sessions);

const round = (at: number) => ({
  tries: [{ stars: 1, right: 1, total: 9, at }],
});
const roundsOf = (id: number | string, modes: readonly string[]) =>
  Object.fromEntries(
    modes.map((mode, i) => [practiceKey(id, mode, 1), round(100 + i)]),
  );

const lesson = classLessons
  .map(lessonUnit)
  .find(({ parts }) => parts.length > 1)!;
const choices = lesson.modes.filter((mode) => mode !== CLASS_WRITING);
const [word, other] = lesson.parts[0]!.map(({ w }) => w) as [string, string];
const later = lesson.parts[1]![0]!.w;

describe('earnedStatuses', () => {
  it('has nothing without practice', () => {
    expect(earned({})).toEqual(new Map());
  });

  it('takes any answer as learning, a wrong or an unfinished one too', () => {
    const question = (item: string) =>
      ({
        kind: 'choice',
        prompt: item,
        options: ['a', 'b'],
        answer: 0,
        reveal: item,
        item,
      }) satisfies ChoiceQuestion;
    const result = earned(
      {
        srs: { 朋友: { box: 0, due: 50 }, 龘龘: { box: 0, due: 50 } },
        mistakes: { [`class:${lesson.id}:${word}`]: { at: 60 } },
      },
      {
        story: {},
        quiz: {
          [`class:${lesson.id}:zh-en:2`]: {
            questions: [question(later), question('老师')],
            answers: [{ right: true, reveal: '' }],
            at: 70,
          },
        },
      },
    );
    expect(result).toEqual(
      new Map([
        ['朋友', { learning: 50 }],
        [word, { learning: 60 }],
        [later, { learning: 70 }],
      ]),
    );
  });

  it('takes a class word as known after every exercise of its part', () => {
    const some = earned({
      classPracticeStats: roundsOf(lesson.id, choices.slice(1)),
    });
    expect(some.get(word)?.learning).toBeDefined();
    expect(some.get(word)?.known).toBeUndefined();

    const stats = roundsOf(lesson.id, choices);
    const all = earned({
      classPracticeStats: stats,
      mistakes: {
        [`class:${lesson.id}:${word}`]: { at: 1 },
        [`class:${lesson.id}:${other}`]: { at: 1, doneAt: 2 },
      },
    });
    expect(all.get(word)?.known).toBeUndefined(); // still waits in the mistakes
    expect(all.get(other)?.known).toBe(99 + choices.length);
    expect(all.get(other)?.knownSince).toBe(99 + choices.length);
    expect(all.get(later)).toBeUndefined();
  });

  it('knows a word since its exercises were first finished', () => {
    const stats = Object.fromEntries(
      Object.entries(roundsOf(lesson.id, choices)).map(([key, { tries }]) => [
        key,
        { tries: [...tries, { ...tries[0]!, at: 5000 }] },
      ]),
    );
    const result = earned({
      classPracticeStats: stats,
      mistakes: { [`class:${lesson.id}:${other}`]: { at: 1, doneAt: 700 } },
    });
    const last = 99 + choices.length;
    expect(result.get(word)).toMatchObject({ known: 5000, knownSince: last });
    // A missed word only since it was worked through.
    expect(result.get(other)).toMatchObject({ known: 5000, knownSince: 700 });
  });

  it('counts rounds finished before their times were kept', () => {
    const classPractice = Object.fromEntries(
      choices.map((mode) => [practiceKey(lesson.id, mode, 1), 3]),
    );
    expect(earned({ classPractice }).get(word)).toEqual({
      learning: 0,
      known: 0,
    });
  });

  it('does the same for stories', () => {
    const story = readingStories
      .map(storyUnit)
      .find(({ parts }) => parts.length)!;
    const result = earned({
      storyPracticeStats: roundsOf(story.id, story.modes),
    });
    for (const { w } of story.parts[0]!)
      expect(result.get(w)?.known).toBeDefined();
  });

  it('takes an HSK character as known after its quizzes, unless missed last', () => {
    const [first, second] = courseParts(COURSE_LESSONS[0]!)[0]!
      .map(({ c }) => c)
      .filter((c) => vocabularyEntry(c)) as [string, string];
    const p: Partial<Progress> = {
      lessons: {
        [courseLessonKey('1', COURSE_LESSONS[0]!.id, 1)]: {
          meaning: { best: 1, at: 10 },
          pinyin: { best: 1, at: 20 },
        },
      },
      srs: {
        [first]: { box: 1, due: 15 + DAY_MS },
        [second]: { box: 0, due: 15 },
      },
    };
    const result = earned(p);
    expect(result.get(first)).toEqual({
      learning: 15,
      known: 20,
      knownSince: 20,
    });
    expect(result.get(second)).toEqual({ learning: 15 });
  });

  it('takes the words of a grammar unit as learning after their round', () => {
    const { id, words } = GRAMMAR_UNITS[0]!;
    const result = earned({
      grammarPracticeStats: { [practiceKey(id, 'words', 1)]: round(100) },
    });
    expect(result.size).toBe(words.length);
    for (const { w } of words) expect(result.get(w)).toEqual({ learning: 100 });
  });

  it('takes a word that passed every review box as known', () => {
    const due = 5 + SRS_DAYS[TOP_BOX]! * DAY_MS;
    expect(
      earned({ srs: { 朋友: { box: TOP_BOX, due } } }).get('朋友'),
    ).toEqual({ learning: 5, known: 5, knownSince: 5 });
  });
});
