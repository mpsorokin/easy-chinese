import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import {
  checkMistakeSource,
  classMistakeSource,
  practiceKey,
  savePractice,
  storyMistakeSource,
  useProgress,
  type PracticeUnit,
} from '@/entities/practice/index.ts';
import PracticeRound from '@/pages/class-translation/ui/PracticeRound.tsx';
import {
  partIndex,
  partNumber,
} from '@/pages/class-translation/model/partIndex.ts';
import {
  storyPath,
  storyPracticePath,
  useStoryRoute,
} from '@/entities/story/index.ts';
import { storyUnit } from '@/features/story-practice/index.ts';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';
import { checkUnit, startedCheck } from '@/features/word-checks/index.ts';
import {
  checksPath,
  classesPath,
  CLASS_PRONUNCIATION,
  isChoiceMode,
  type ChoiceMode,
} from '@/shared/config/index.ts';
import {
  classPronunciationQuestions,
  classTranslationQuestions,
} from '@/entities/class-lesson/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import '@/pages/class-translation/ui/classTranslation.css';

const mistakeSources = {
  class: classMistakeSource,
  story: storyMistakeSource,
  check: checkMistakeSource,
};

// The wrong options come from the unit's `pool`; without one, from the words of the round,
// and in the pronunciation round from all the words.
const questionsOf = (
  mode: ChoiceMode,
  words: readonly HskWord[],
  { words: all, pool }: PracticeUnit,
) =>
  mode === CLASS_PRONUNCIATION
    ? classPronunciationQuestions(words, pool ?? all)
    : classTranslationQuestions(words, mode, pool);

const instructionOf = (mode: ChoiceMode) =>
  mode === CLASS_PRONUNCIATION
    ? t.classChoosePronunciation
    : mode === 'listen-zh'
      ? t.quizListenChoose
      : t.classChooseTranslation;

// '…/practice/<direction>[/<part>]': one translation or pronunciation round over a part of
// the words of a class, a boss, a story or a check.
function UnitRound({
  kind,
  unit,
}: {
  kind: keyof typeof mistakeSources;
  unit: PracticeUnit;
}) {
  const { direction: mode, part } = useParams();
  const index = partIndex(part);
  const words = unit.parts[index];
  if (
    !isChoiceMode(mode) ||
    !unit.modes.includes(mode) ||
    unit.locked ||
    !words
  )
    return <Navigate to={unit.back.to} replace />;
  const roundKey = practiceKey(unit.id, mode, index + 1);
  return (
    <PracticeRound
      key={roundKey}
      session={mistakeSources[kind](roundKey)}
      title={
        mode === CLASS_PRONUNCIATION
          ? t.classPronunciation
          : t.classTranslation[mode]
      }
      name={unit.name}
      context={unit.context}
      contextLang={unit.contextLang}
      part={unit.parts.length > 1 ? romanNumeral(index + 1) : undefined}
      instructions={
        // The prompt of 'listen-en' carries its own.
        mode !== 'listen-en' && (
          <p className="class-translation-instruction">{instructionOf(mode)}</p>
        )
      }
      className="class-translation-page"
      back={unit.back.to}
      exitLabel={unit.back.children}
      build={() => questionsOf(mode, words, unit)}
      manualNext
      saveScore={(score, result) => savePractice(kind, roundKey, score, result)}
    />
  );
}

export default function ClassTranslationPage() {
  const { progress } = useProgress();
  const unit = classUnit(useParams().lesson, progress);
  if (!unit) return <Navigate to={classesPath} replace />;
  return <UnitRound kind="class" unit={unit} />;
}

// A round over a part of a reading story's new words.
export function StoryTranslationPage() {
  const { direction, part } = useParams();
  const route = useStoryRoute((story) =>
    isChoiceMode(direction)
      ? storyPracticePath(story, direction, partNumber(part))
      : storyPath(story),
  );
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  return <UnitRound kind="story" unit={storyUnit(route.story)} />;
}

// A round over the words of a started check.
export function CheckTranslationPage() {
  const { progress } = useProgress();
  const statuses = useWordStatuses();
  const check = startedCheck(progress, useParams().pool);
  if (!check) return <Navigate to={checksPath} replace />;
  return <UnitRound kind="check" unit={checkUnit(check, statuses)} />;
}
