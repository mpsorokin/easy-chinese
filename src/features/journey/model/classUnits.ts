// What My Classes practises: the lessons, and after every second one a boss over the words
// missed in those two. Both have the same rounds, flashcards and mistakes.
import {
  canPracticeClass,
  canPracticeClassPronunciation,
  classLesson,
  classLessons,
  classTranslationParts,
  classTranslationWords,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import {
  classMistakeSource,
  missedItems,
  practiceKey,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  bossId,
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  classPath,
  classPronunciationPath,
  classTranslationPath,
  classWritingPath,
  translationDirections,
  type BossId,
  type ClassOwner,
  type PracticeMode,
} from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { t } from '@/shared/i18n/index.ts';

// The stars every exercise of a boss's two lessons needs, writing aside, to open it.
export const BOSS_STARS = 3;

export type ClassUnit = {
  id: ClassOwner;
  name: string;
  // The heading of its rounds, in the language of the class notes.
  context: string;
  contextLang: string;
  back: { to: string; children: string };
  words: readonly HskWord[];
  // Where the wrong options come from when it is not just the words of the round.
  pool?: readonly HskWord[];
  parts: readonly HskWord[][];
  modes: readonly PracticeMode[];
  lastLesson: number; // the words are known up to here
  locked: boolean;
};

export type ClassBoss = ClassUnit & {
  id: BossId;
  // How far each of its two lessons is towards opening it.
  gates: { lesson: number; passed: number; total: number }[];
};

// Every part must have enough distinct answers for a type of exercise.
function modesOf(pools: readonly (readonly HskWord[])[]): PracticeMode[] {
  const modes: PracticeMode[] = translationDirections.filter((direction) =>
    pools.every((pool) => canPracticeClass(pool, direction)),
  );
  modes.push(CLASS_WRITING);
  if (pools.every((pool) => canPracticeClassPronunciation(pool)))
    modes.push(CLASS_PRONUNCIATION);
  return modes;
}

function makeUnit(lesson: ClassLesson): ClassUnit {
  const words = classTranslationWords(lesson);
  const parts = words.length ? classTranslationParts(words) : [];
  return {
    id: lesson.id,
    name: t.lessonN(lesson.id),
    context: lesson.label,
    contextLang: 'ru',
    back: { to: classPath(lesson.id), children: t.classBackToLesson },
    words,
    parts,
    modes: parts.length ? modesOf(parts) : [],
    lastLesson: lesson.id,
    locked: false,
  };
}

const units = classLessons.map(makeUnit);
const unitOf = new Map(units.map((unit) => [unit.id, unit]));

export const lessonUnit = (lesson: ClassLesson): ClassUnit =>
  unitOf.get(lesson.id) ?? makeUnit(lesson);

// Every round of a unit, part by part.
export const unitRounds = ({ id, parts, modes }: ClassUnit) =>
  parts.flatMap((_, i) =>
    modes.map((mode) => ({
      mode,
      part: i + 1,
      key: practiceKey(id, mode, i + 1),
    })),
  );

const bossLessons = units.flatMap((second, i) => {
  const first = units[i - 1];
  if (i % 2 === 0 || !first) return [];
  const lessons = [first, second];
  const words = lessons.flatMap((lesson) => lesson.words);
  const pool = [
    ...new Map([...words].reverse().map((word) => [word.w, word])).values(),
  ].reverse();
  return [
    {
      id: bossId(second.lastLesson),
      lastLesson: second.lastLesson,
      lessons,
      pool,
      modes: modesOf([pool]),
    },
  ];
});

// The bosses as the learner's progress makes them: open or not, with the words missed in
// their lessons, worked through since or not.
export const classBosses = (progress: Progress): ClassBoss[] =>
  bossLessons.map(({ id, lastLesson, lessons, pool, modes }) => {
    const gates = lessons.map((lesson) => {
      const rounds = unitRounds(lesson).filter(
        ({ mode }) => mode !== CLASS_WRITING,
      );
      return {
        lesson: lesson.lastLesson,
        passed: rounds.filter(
          ({ key }) => (progress.classPractice?.[key] ?? 0) >= BOSS_STARS,
        ).length,
        total: rounds.length,
      };
    });
    const missed = new Set(
      lessons.flatMap((lesson) =>
        missedItems(progress.mistakes, classMistakeSource(lesson.id)),
      ),
    );
    const words = pool.filter(({ w }) => missed.has(w));
    const name = t.boss.name(lastLesson);
    return {
      id,
      name,
      context: name,
      contextLang: 'en',
      back: { to: classPath(id), children: t.boss.back },
      words,
      pool,
      parts: words.length ? classTranslationParts(words) : [],
      modes,
      lastLesson,
      locked: gates.some(({ passed, total }) => passed < total),
      gates,
    };
  });

// The lesson or boss a ':lesson' parameter names.
export function classUnit(
  id: string | undefined,
  progress: Progress,
): ClassUnit | undefined {
  const lesson = classLesson(id);
  return lesson
    ? lessonUnit(lesson)
    : classBosses(progress).find((boss) => boss.id === id);
}

// What the exercise cards need. Both the lesson grid and the journey must offer the same
// rounds and part URLs.
export const classPracticePlan = ({ id, parts, modes }: ClassUnit) => ({
  owner: id,
  parts: parts.length,
  modes,
  path: (mode: PracticeMode, part?: number) =>
    mode === CLASS_WRITING
      ? classWritingPath(id, part)
      : mode === CLASS_PRONUNCIATION
        ? classPronunciationPath(id, part)
        : classTranslationPath(id, mode, part),
});
