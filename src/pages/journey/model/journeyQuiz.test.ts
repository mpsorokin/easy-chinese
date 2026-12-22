import { describe, expect, it } from 'vitest';
import { COURSE_LESSONS } from '@/entities/course/model/courseContent.ts';
import { loadDialogues } from '@/entities/course/model/courseDialogues.ts';
import type {
  CourseDialogues,
  CourseLesson,
} from '@/entities/course/model/courseTypes.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/model/hsk.ts';
import type { Question } from '@/entities/exercise/model/exercises.ts';
import {
  CHECKPOINT,
  PRACTICE_SIZE,
  checkpointQuiz,
  practiceQuiz,
  reviewQuiz,
  sentenceLines,
} from '@/pages/journey/model/journeyQuiz.ts';

// Deterministic rng.
const seeded =
  (seed = 1) =>
  () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

const lesson1 = COURSE_LESSONS[0]!;
const dialogues1 = await loadDialogues(lesson1.id);

const items = (qs: Question[]) => qs.map((q) => q.item).filter(Boolean);

describe('journey quizzes', () => {
  it('practice: each item once, ends with one word to write', () => {
    const qs = practiceQuiz(HSK1_LEVEL, lesson1, 1, seeded());
    const mixed = qs.filter((q) => q.kind !== 'write');
    expect(mixed.length).toBeLessThanOrEqual(PRACTICE_SIZE);
    expect(new Set(items(mixed)).size).toBe(items(mixed).length);
    expect(qs.filter((q) => q.kind === 'write').length).toBeLessThanOrEqual(1);
    if (qs.some((q) => q.kind === 'write'))
      expect(qs.at(-1)!.kind).toBe('write');
  });

  it('checkpoint: characters and words of the lesson, then dialogue lines', () => {
    const qs = checkpointQuiz(HSK1_LEVEL, lesson1, dialogues1, seeded(3));
    const sentences = qs.filter(
      (q) => q.kind === 'build' && q.mode === 'sentence',
    );
    expect(sentences.length).toBe(CHECKPOINT.sentences);
    expect(qs.slice(-sentences.length)).toEqual(sentences);
    expect(qs.length).toBeLessThanOrEqual(
      CHECKPOINT.chars + CHECKPOINT.words + CHECKPOINT.sentences,
    );
  });

  it('dialogue lines keep only characters with readings', () => {
    for (const l of sentenceLines(lesson1, dialogues1)) {
      expect(l.chars.every((c) => /\p{Script=Han}/u.test(c))).toBe(true);
      // Erhua (哪儿 nǎr) reads as one syllable, so only check there is a reading.
      expect(l.py.length).toBeGreaterThan(0);
    }
  });

  it('review: characters and known words among the due items', () => {
    const qs = reviewQuiz(HSK1_LEVEL, ['你', '好', '老师', 'zz'], seeded());
    expect(new Set(items(qs))).toEqual(new Set(['你', '好', '老师']));
  });

  it('has no sentences for a lesson without dialogues', () => {
    expect(sentenceLines(lesson1, {})).toEqual([]);
  });

  it('drops a line with no reading, a short line, and unknown review items', () => {
    const bare: CourseLesson = {
      id: 99,
      parts: ['你'],
      exercises: ['exercise1'],
    };
    const lines: CourseDialogues = {
      exercise1: [
        {
          segments: [{ t: '你', py: 'nǐ' }, { t: '好' }],
          en: 'missing reading',
        },
        {
          segments: [
            { t: '你', py: 'nǐ' },
            { t: '好', py: 'hǎo' },
            { t: '吗', py: 'ma' },
          ],
          en: 'How are you?',
        },
        {
          segments: [{ t: '啊', py: 'a' }, { t: '。' }],
          en: 'too short',
        },
      ],
    };
    expect(sentenceLines(bare, lines).map((l) => l.en)).toEqual([
      'How are you?',
      'too short',
    ]);
    const sentences = checkpointQuiz(HSK1_LEVEL, bare, lines, seeded()).filter(
      (q) => q.kind === 'build' && q.mode === 'sentence',
    );
    expect(sentences).toHaveLength(1);
    expect(practiceQuiz(HSK1_LEVEL, lesson1, 99, seeded())).toEqual([]);
    const qs = reviewQuiz(
      HSK1_LEVEL,
      ['你', '龘', '老师', '甲乙丙', 'zz'],
      seeded(),
    );
    expect(new Set(items(qs))).toEqual(new Set(['你', '老师']));
  });
});
