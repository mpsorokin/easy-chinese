import { useMemo, useState } from 'react';
import {
  canPracticeClass,
  canPracticeClassPronunciation,
  classLessons,
  classTranslationParts,
  classTranslationWords,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import {
  classMistakeSource,
  isLiveRound,
  loadSessions,
  medalProgress,
  mistakeModes,
  PASS_STARS,
  pendingMistakes,
  practiceKey,
  sessionKey,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  classMistakesPath,
  classPronunciationPath,
  classTranslationPath,
  classWritingPath,
  translationDirections,
  withJourney,
  type PracticeMode,
} from '@/shared/config/index.ts';
import { practiceTitles, t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';

// Both the lesson grid and the journey must offer the same rounds and part URLs.
export function classPracticePlan(lesson: ClassLesson) {
  const words = classTranslationWords(lesson);
  if (!words.length) return undefined;
  const parts = classTranslationParts(words);
  const modes: PracticeMode[] = translationDirections.filter((direction) =>
    parts.every((part) => canPracticeClass(part, direction)),
  );
  modes.push(CLASS_WRITING);
  if (parts.every(canPracticeClassPronunciation))
    modes.push(CLASS_PRONUNCIATION);
  return {
    owner: lesson.id,
    parts: parts.length,
    modes,
    path: (mode: PracticeMode, part?: number) =>
      mode === CLASS_WRITING
        ? classWritingPath(lesson.id, part)
        : mode === CLASS_PRONUNCIATION
          ? classPronunciationPath(lesson.id, part)
          : classTranslationPath(lesson.id, mode, part),
  };
}

const lessons = classLessons.flatMap((lesson) => {
  const plan = classPracticePlan(lesson);
  if (!plan) return [];
  const rounds = Array.from({ length: plan.parts }, (_, i) => i + 1).flatMap(
    (part) =>
      plan.modes.map((mode) => ({
        lesson: lesson.id,
        key: practiceKey(lesson.id, mode, part),
        mode,
        title: practiceTitles[mode],
        part: plan.parts > 1 ? romanNumeral(part) : undefined,
        href: withJourney(plan.path(mode, plan.parts > 1 ? part : undefined)),
      })),
  );
  return [{ lesson, rounds }];
});

function partial(quiz: Sessions['quiz'][string] | undefined) {
  if (!quiz) return undefined;
  return {
    at: quiz.at,
    done: quiz.answers.length - (quiz.pendingReveal ? 1 : 0),
    total: quiz.questions.length,
  };
}

// Writing steps are extra: a lesson is done (gold) without them, and with them it is platinum.
// They are left out of the counts and offered last, once every other step is complete.
// A saved repeat still resumes, even when the previous best score already passed.
// Only current class rounds and live class mistake sessions are eligible.
export function placeClassJourney(progress: Progress, sessions: Sessions) {
  const regions = lessons.map(({ lesson, rounds }) => {
    const steps = rounds.map((round) => {
      const score = progress.classPractice?.[round.key];
      return {
        ...round,
        score,
        complete: (score ?? 0) >= PASS_STARS,
        partial: partial(sessions.quiz[classMistakeSource(round.key)]),
      };
    });
    const pending = pendingMistakes(
      progress.mistakes,
      classMistakeSource(lesson.id),
    ).length;
    const reviewPath = classMistakesPath(lesson.id);
    const reviews = pending
      ? mistakeModes.flatMap((mode) => {
          const key = sessionKey(mode, String(lesson.id));
          const saved = sessions.quiz[key];
          if (!saved || !isLiveRound(saved, progress.mistakes)) return [];
          return [
            {
              key,
              lesson: lesson.id,
              title: t.mistakes.modes[mode],
              part: undefined,
              href: withJourney(`${reviewPath}/${mode}`),
              partial: partial(saved),
            },
          ];
        })
      : [];
    return {
      lesson,
      steps,
      pending,
      reviews,
      reviewHref: withJourney(reviewPath),
      ...medalProgress(
        steps.map((step) => ({
          stars: step.score ?? 0,
          writing: step.mode === CLASS_WRITING,
        })),
      ),
    };
  });
  const steps = regions.flatMap((region) => region.steps);
  const saved = regions
    .flatMap((region) => [...region.steps, ...region.reviews])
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
      (step) =>
        step.lesson === last?.lesson && steps.indexOf(step) >= lastIndex,
    ) ??
    unfinished.find((step) => step.lesson === last?.lesson) ??
    unfinished.find((step) => last && step.lesson > last.lesson) ??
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
