import { useMemo, useState } from 'react';
import { classLessons } from '@/entities/class-lesson/index.ts';
import {
  classMistakeSource,
  loadSessions,
  medalProgress,
  PASS_STARS,
  pendingEntries,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import {
  classBosses,
  classPracticePlan,
  lessonUnit,
  unitRounds,
  type ClassUnit,
} from '@/features/journey/model/classUnits.ts';
import {
  CLASS_WRITING,
  classMistakesPath,
  withJourney,
} from '@/shared/config/index.ts';
import { practiceTitles } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';

const lessons = classLessons
  .map((lesson) => ({ lesson, unit: lessonUnit(lesson) }))
  .filter(({ unit }) => unit.words.length);

// How far a round left unfinished has got.
export function savedRound(quiz: Sessions['quiz'][string] | undefined) {
  if (!quiz) return undefined;
  return {
    at: quiz.at,
    done: quiz.answers.length - (quiz.pendingReveal ? 1 : 0),
    total: quiz.questions.length,
  };
}

// Where one lesson or boss stands: its steps, mistakes and medal.
function placeUnit<Unit extends ClassUnit>(
  unit: Unit,
  progress: Progress,
  sessions: Sessions,
) {
  const { path } = classPracticePlan(unit);
  const several = unit.parts.length > 1;
  const steps = unitRounds(unit).map(({ mode, part, key }) => {
    const score = progress.classPractice?.[key];
    return {
      owner: unit.id,
      place: unit.name,
      key,
      mode,
      title: practiceTitles[mode],
      part: several ? romanNumeral(part) : undefined,
      href: withJourney(path(mode, several ? part : undefined)),
      score,
      complete: (score ?? 0) >= PASS_STARS,
      partial: savedRound(sessions.quiz[classMistakeSource(key)]),
    };
  });
  return {
    unit,
    steps,
    pending: pendingEntries(
      progress.mistakes,
      classMistakeSource(unit.id),
      unit.words,
      ({ w }) => w,
    ).length,
    reviewHref: withJourney(classMistakesPath(unit.id)),
    ...medalProgress(
      steps.map((step) => ({
        stars: step.score ?? 0,
        writing: step.mode === CLASS_WRITING,
      })),
    ),
  };
}

// A region is a lesson, with the boss that follows it, if any.
// Writing steps are extra: a lesson is done (gold) without them, and with them it is platinum.
// They are left out of the counts and offered last, once every other step is complete.
// A saved repeat still resumes, even when the previous best score already passed.
// Only current class rounds are eligible; those of a boss once it is open.
export function placeClassJourney(progress: Progress, sessions: Sessions) {
  const bosses = classBosses(progress);
  const regions = lessons.map(({ lesson, unit }) => {
    const boss = bosses.find(({ lastLesson }) => lastLesson === lesson.id);
    return {
      lesson,
      ...placeUnit(unit, progress, sessions),
      boss: boss && placeUnit(boss, progress, sessions),
    };
  });
  const steps = regions.flatMap(({ steps, boss }) => [
    ...steps,
    ...(boss && !boss.unit.locked ? boss.steps : []),
  ]);
  const saved = steps
    .filter((step) => step.partial)
    .sort((a, b) => (b.partial?.at ?? 0) - (a.partial?.at ?? 0))[0];
  // Older saves and imports only have best scores. Start near the furthest
  // attempted step in those saves, without treating HSK activity as class work.
  const last =
    steps.find((step) => step.key === progress.lastClassPractice) ??
    steps.filter((step) => step.score !== undefined).at(-1);
  const lastIndex = last ? steps.indexOf(last) : 0;
  const main = steps.filter((step) => step.mode !== CLASS_WRITING);
  const mainLeft = main.filter((step) => !step.complete);
  const unfinished = mainLeft.length
    ? mainLeft
    : steps.filter((step) => !step.complete);
  // Continue the current part before circling back to earlier gaps in this lesson.
  const next =
    saved ??
    unfinished.find(
      (step) => step.owner === last?.owner && steps.indexOf(step) >= lastIndex,
    ) ??
    unfinished.find((step) => step.owner === last?.owner) ??
    unfinished.find((step) => last && steps.indexOf(step) > lastIndex) ??
    unfinished[0];
  return {
    regions,
    next,
    done: main.length - mainLeft.length,
    total: main.length,
  };
}

export function useClassJourney(progress: Progress) {
  const [sessions] = useState(() => loadSessions());
  return useMemo(
    () => placeClassJourney(progress, sessions),
    [progress, sessions],
  );
}
