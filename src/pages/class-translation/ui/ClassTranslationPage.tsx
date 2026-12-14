import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  classMistakeSource,
  practiceKey,
  savePractice,
  storyMistakeSource,
  type RoundResult,
} from '@/entities/practice/index.ts';
import PracticeRound from '@/pages/class-translation/ui/PracticeRound.tsx';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';
import {
  classLesson,
  classPronunciationQuestions,
} from '@/entities/class-lesson/index.ts';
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
  classTranslationParts,
  classTranslationQuestions,
  classTranslationWords,
} from '@/entities/class-lesson/index.ts';
import type { ChoiceQuestion } from '@/entities/practice/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import '@/pages/class-translation/ui/classTranslation.css';

type Direction = TranslationDirection | typeof CLASS_PRONUNCIATION;

// One translation or pronunciation round over a part of the words of a class or a story.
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
  const listening = direction === 'listen-en';
  const pronunciation = direction === CLASS_PRONUNCIATION;
  return (
    <PracticeRound
      {...round}
      title={
        pronunciation ? t.classPronunciation : t.classTranslation[direction]
      }
      instructions={
        !listening && (
          <p className="class-translation-instruction">
            {pronunciation
              ? t.classChoosePronunciation
              : t.classChooseTranslation}
          </p>
        )
      }
      closeIcon={listening ? <WriteIcon name="back" /> : undefined}
      className={
        'class-translation-page' + (listening ? ' class-listening-page' : '')
      }
      build={makeQuestions}
      manualNext
    />
  );
}

const roundQuestions =
  (direction: Direction, words: readonly HskWord[], all: readonly HskWord[]) =>
  () =>
    direction === CLASS_PRONUNCIATION
      ? classPronunciationQuestions(words, all)
      : classTranslationQuestions(words, direction);

export default function ClassTranslationPage() {
  const { lesson: id, direction, part } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const all = classTranslationWords(lesson);
  const parts = classTranslationParts(all);
  const index = partIndex(part);
  const words = parts[index];
  if (
    !(direction === CLASS_PRONUNCIATION || isTranslationDirection(direction)) ||
    !words
  )
    return <Navigate to={classPath(lesson.id)} replace />;
  const roundKey = practiceKey(lesson.id, direction, index + 1);
  return (
    <TranslationRound
      key={`${lesson.id}:${direction}:${index}`}
      direction={direction}
      makeQuestions={roundQuestions(direction, words, all)}
      session={classMistakeSource(roundKey)}
      context={lesson.label}
      contextLang="ru"
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
      back={classPath(lesson.id)}
      exitLabel={t.classBackToLesson}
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
      saveScore={(score) => savePractice('story', roundKey, score)}
    />
  );
}
