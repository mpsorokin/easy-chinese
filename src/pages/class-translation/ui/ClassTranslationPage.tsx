import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import {
  classMistakeSource,
  practiceKey,
  savePractice,
  storyMistakeSource,
  useProgress,
  type RoundResult,
} from '@/entities/practice/index.ts';
import PracticeRound from '@/pages/class-translation/ui/PracticeRound.tsx';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';
import {
  readingStory,
  storyFolder,
  storyPath,
  storyPracticePath,
} from '@/entities/story/index.ts';
import { isStoryMode, storyPractice } from '@/features/story-practice/index.ts';
import {
  classesPath,
  CLASS_PRONUNCIATION,
  classPath,
  isTranslationDirection,
  missingStoryPath,
  type TranslationDirection,
} from '@/shared/config/index.ts';
import {
  classPronunciationQuestions,
  classTranslationQuestions,
} from '@/entities/class-lesson/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import type { ChoiceQuestion } from '@/entities/exercise/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import '@/pages/class-translation/ui/classTranslation.css';

type Direction = TranslationDirection | typeof CLASS_PRONUNCIATION;

// One translation or pronunciation round over a part of the words of a class, a boss or a story.
function TranslationRound({
  direction,
  makeQuestions,
  ...round
}: {
  direction: Direction;
  makeQuestions: () => ChoiceQuestion[];
  session: string;
  context: string;
  contextLang?: string;
  part?: string;
  back: string;
  exitLabel: string;
  saveScore: (score: number, result: RoundResult) => void;
}) {
  const pronunciation = direction === CLASS_PRONUNCIATION;
  return (
    <PracticeRound
      {...round}
      title={
        pronunciation ? t.classPronunciation : t.classTranslation[direction]
      }
      instructions={
        // The prompt of 'listen-en' carries its own.
        direction !== 'listen-en' && (
          <p className="class-translation-instruction">
            {pronunciation
              ? t.classChoosePronunciation
              : direction === 'listen-zh'
                ? t.quizListenChoose
                : t.classChooseTranslation}
          </p>
        )
      }
      className="class-translation-page"
      build={makeQuestions}
      manualNext
    />
  );
}

// `pool`: where the wrong options come from; the pronunciation round takes them from `all`.
const roundQuestions =
  (
    direction: Direction,
    words: readonly HskWord[],
    all: readonly HskWord[],
    pool?: readonly HskWord[],
  ) =>
  () =>
    direction === CLASS_PRONUNCIATION
      ? classPronunciationQuestions(words, pool ?? all)
      : classTranslationQuestions(words, direction, pool);

export default function ClassTranslationPage() {
  const { lesson: id, direction, part } = useParams();
  const { progress } = useProgress();
  const unit = classUnit(id, progress);
  if (!unit) return <Navigate to={classesPath} replace />;
  const { words: all, parts, pool, modes } = unit;
  const index = partIndex(part);
  const words = parts[index];
  if (
    !(direction === CLASS_PRONUNCIATION || isTranslationDirection(direction)) ||
    !modes.includes(direction) ||
    unit.locked ||
    !words
  )
    return <Navigate to={classPath(unit.id)} replace />;
  const roundKey = practiceKey(unit.id, direction, index + 1);
  return (
    <TranslationRound
      key={`${unit.id}:${direction}:${index}`}
      direction={direction}
      makeQuestions={roundQuestions(direction, words, all, pool)}
      session={classMistakeSource(roundKey)}
      context={unit.context}
      contextLang={unit.contextLang}
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
      back={unit.back.to}
      exitLabel={unit.back.children}
      saveScore={(score, result) =>
        savePractice('class', roundKey, score, result)
      }
    />
  );
}

// A round over a part of a reading story's new words.
export function StoryTranslationPage() {
  const { folder, story: id, direction, part } = useParams();
  const story = readingStory(id);
  if (!story) return <Navigate to={missingStoryPath(folder)} replace />;
  const { words: all, parts, modes } = storyPractice(story);
  const index = partIndex(part);
  const words = parts[index];
  if (!isStoryMode(direction) || !modes.includes(direction) || !words)
    return <Navigate to={storyPath(story)} replace />;
  if (folder !== storyFolder(story))
    return (
      <Navigate
        to={storyPracticePath(
          story,
          direction,
          part === undefined ? undefined : index + 1,
        )}
        replace
      />
    );
  const roundKey = practiceKey(story.id, direction, index + 1);
  return (
    <TranslationRound
      key={`${story.id}:${direction}:${index}`}
      direction={direction}
      makeQuestions={roundQuestions(direction, words, all)}
      session={`${storyMistakeSource(story.id)}:${direction}:${index + 1}`}
      context={story.titleZh}
      contextLang="zh-Hans"
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
      back={storyPath(story)}
      exitLabel={t.readingBackToStory}
      saveScore={(score, result) =>
        savePractice('story', roundKey, score, result)
      }
    />
  );
}
