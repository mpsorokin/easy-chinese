// The statuses in My Vocabulary that words have earned by practice, read from what progress
// already keeps. Any answer about a word, a wrong one too, makes it Learning. It is Known once
// every exercise of its lesson part has been finished, writing aside, and it waits in none of
// that lesson's mistakes: the same rule by which a word leaves the mistakes. Pure data.
// It needs every lesson and story, so autoWordStatuses.ts loads it in the background.
import { classLessons } from '@/entities/class-lesson/index.ts';
import {
  COURSE_LESSONS,
  courseParts,
  courseWords,
} from '@/entities/course/index.ts';
import {
  availableExercises,
  isRadicalQuizKind,
  RADICAL_EXERCISES,
  type ExerciseId,
} from '@/entities/exercise/index.ts';
import { GRAMMAR_UNITS } from '@/entities/grammar/index.ts';
import {
  HSK1_LEVEL,
  lessonChars,
  lessonWords,
  type HskChar,
  type HskWord,
} from '@/entities/hanzi/index.ts';
import {
  answeredAt,
  classMistakeSource,
  courseLessonKey,
  exerciseKey,
  lessonKey,
  mistakeDoneAt,
  missedTimes,
  pendingItems,
  practiceKey,
  radicalMistakeSource,
  storyMistakeSource,
  TOP_BOX,
  type PracticeKind,
  type PracticeUnit,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import {
  radicalChars,
  radicalKey,
  RADICALS,
} from '@/entities/radical/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import {
  vocabularyEntry,
  type EarnedStatus,
} from '@/entities/vocabulary/index.ts';
import { lessonUnit } from '@/features/journey/index.ts';
import { storyUnit } from '@/features/story-practice/index.ts';
import { CLASS_WRITING, COURSE_LEVEL } from '@/shared/config/index.ts';

type Source = { kind: PracticeKind; scope: string; unit: PracticeUnit };

// Classes and stories. A boss only repeats words already missed in its lessons.
const units: readonly Source[] = [
  ...classLessons.map((lesson): Source => ({
    kind: 'class',
    scope: classMistakeSource(lesson.id),
    unit: lessonUnit(lesson),
  })),
  ...readingStories.map((story): Source => ({
    kind: 'story',
    scope: storyMistakeSource(story.id),
    unit: storyUnit(story),
  })),
];

const isWriting = (ex: ExerciseId) => ex === 'write' || ex === 'wordWrite';

// What a set of HSK characters and words is asked, item by item.
function lessonItems(
  key: string,
  chars: readonly HskChar[],
  words: readonly HskWord[],
) {
  const inChars = new Set(chars.map(({ c }) => c));
  const inWords = new Set(words.map(({ w }) => w));
  const offered = availableExercises({
    hasWords: words.length > 0,
    hasMultiWords: words.some(({ w }) => [...w].length > 1),
  }).filter((ex) => !isWriting(ex));
  return [...new Set([...inChars, ...inWords])].map((item) => ({
    key,
    item,
    exercises: offered.filter((ex) =>
      ex === 'words'
        ? inWords.has(item)
        : ex === 'pick'
          ? inWords.has(item) && [...item].length > 1
          : inChars.has(item),
    ),
  }));
}

// The parts of the HSK lessons and the themed topics.
const hskItems = [
  ...COURSE_LESSONS.flatMap((lesson) =>
    courseParts(lesson).flatMap((chars, i) =>
      lessonItems(
        courseLessonKey(COURSE_LEVEL, lesson.id, i + 1),
        chars,
        courseWords(lesson, i + 1),
      ),
    ),
  ),
  ...HSK1_LEVEL.lessons.flatMap(({ id }, i) =>
    lessonItems(
      lessonKey(HSK1_LEVEL.id, id),
      lessonChars(HSK1_LEVEL, i),
      lessonWords(HSK1_LEVEL, i),
    ),
  ),
];

const radicalExercises = RADICAL_EXERCISES.filter(isRadicalQuizKind);

// The latest of the times once there are all of them.
const allDone = (times: readonly (number | undefined)[]) =>
  times.length > 0 && times.every((at) => at !== undefined)
    ? Math.max(...times)
    : undefined;

// When an exercise of a lesson or radical was first finished, as far as its rounds are kept.
const firstFinished = (p: Progress, key: string, ex: ExerciseId) => {
  const best = p.lessons[key]?.[ex];
  return (
    best && (p.exerciseStats?.[exerciseKey(key, ex)]?.tries[0]?.at ?? best.at)
  );
};

export function earnedStatuses(
  p: Progress,
  sessions: Sessions,
): Map<string, EarnedStatus> {
  const earned = new Map<string, EarnedStatus>();
  // `since`: when a word was first known, if not at the latest practice.
  const earn = (
    status: 'learning' | 'known',
    item: string,
    at: number | undefined,
    since = at,
  ) => {
    if (at === undefined) return;
    // Words that sound the same were once missed together: "他、她".
    for (const word of item.split('、')) {
      if (!vocabularyEntry(word)) continue;
      const saved = earned.get(word);
      earned.set(word, {
        ...saved,
        [status]: Math.max(saved?.[status] ?? 0, at),
        ...(status === 'known' &&
          since && {
            knownSince: Math.min(saved?.knownSince ?? Infinity, since),
          }),
      });
    }
  };

  for (const [item, entry] of Object.entries(p.srs ?? {})) {
    const at = Math.max(0, answeredAt(entry));
    earn('learning', item, at);
    // Remembered through every box of the review.
    if (entry.box === TOP_BOX) earn('known', item, at);
  }
  for (const { item, at } of missedTimes(p.mistakes))
    earn('learning', item, at);
  for (const { questions, answers, at } of Object.values(sessions.quiz))
    for (const { item } of questions.slice(0, answers.length))
      if (item) earn('learning', item, at);

  for (const { kind, scope, unit } of units) {
    const waiting = new Set(pendingItems(p.mistakes, scope));
    unit.parts.forEach((words, i) => {
      // When a round was finished: last, or with 0 first; 0 if that was before the times
      // were kept.
      const finished = (mode: string, which = -1) => {
        const key = practiceKey(unit.id, mode, i + 1);
        return (
          p[`${kind}PracticeStats`]?.[key]?.tries.at(which)?.at ??
          (p[`${kind}Practice`]?.[key] === undefined ? undefined : 0)
        );
      };
      const counted = unit.modes.filter((mode) => mode !== CLASS_WRITING);
      const done = allDone(counted.map((mode) => finished(mode)));
      const firstDone = allDone(counted.map((mode) => finished(mode, 0)));
      for (const { w } of words) {
        for (const mode of unit.modes) earn('learning', w, finished(mode));
        if (waiting.has(w) || firstDone === undefined) continue;
        const reviewed = mistakeDoneAt(p.mistakes, scope, w) ?? 0;
        // A time that was not kept is not known from the mistakes either.
        earn('known', w, done, firstDone && Math.max(firstDone, reviewed));
      }
    });
  }

  // A grammar unit teaches its words only as far as Learning: its rounds test the grammar.
  for (const { id, words } of GRAMMAR_UNITS) {
    const at =
      p.grammarPracticeStats?.[practiceKey(id, 'words', 1)]?.tries.at(-1)?.at;
    for (const { w } of words) earn('learning', w, at);
  }

  for (const radical of RADICALS) {
    const key = radicalKey(radical.id);
    const results = p.lessons[key];
    const waiting = new Set(
      pendingItems(p.mistakes, radicalMistakeSource(radical.id)),
    );
    const times = radicalExercises.map((ex) => results?.[ex]?.at);
    const since = allDone(
      radicalExercises.map((ex) => firstFinished(p, key, ex)),
    );
    for (const c of radicalChars(radical)) {
      for (const at of times) earn('learning', c, at);
      if (!waiting.has(c)) earn('known', c, allDone(times), since);
    }
  }

  // These lessons keep no mistakes; a word missed last time is in the first review box.
  for (const { key, item, exercises } of hskItems) {
    const entry = p.srs?.[item];
    if (!entry?.box) continue;
    const done = allDone(exercises.map((ex) => p.lessons[key]?.[ex]?.at));
    const since = allDone(exercises.map((ex) => firstFinished(p, key, ex)));
    if (done !== undefined)
      earn('known', item, Math.max(done, answeredAt(entry)), since);
  }
  return earned;
}
