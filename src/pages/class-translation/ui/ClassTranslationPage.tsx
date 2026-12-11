import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  classMistakeSource,
  classPracticeKey,
  classPracticeStars,
  saveClassPractice,
  saveStoryPractice,
  storyMistakeSource,
  storyPracticeKey,
} from '@/entities/practice/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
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
  readingPath,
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

// One round over a part of the words of a class or a story: mistakes are kept under
// `session`, the best score under the caller's key.
function TranslationRound({
  direction,
  makeQuestions,
  session,
  context,
  contextLang,
  part,
  back,
  exitLabel,
  saveScore,
}: {
  direction: Direction;
  makeQuestions: () => ChoiceQuestion[];
  session: string;
  context: string;
  contextLang?: string;
  // Roman numeral of the part, when the words are practised in several.
  part?: string;
  back: string;
  exitLabel: string;
  saveScore: (score: number) => void;
}) {
  const listening = direction === 'listen-en';
  const pronunciation = direction === CLASS_PRONUNCIATION;
  const title = pronunciation
    ? t.classPronunciation
    : t.classTranslation[direction];

  return (
    <QuizPage
      session={session}
      title={title}
      subtitle={
        <p className="class-translation-lesson" lang={contextLang}>
          {context}
          {part && ` · ${part}`}
        </p>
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
      closeIcon={listening ? <WriteIcon name="back" /> : t.quizExit}
      className={
        'class-translation-page' + (listening ? ' class-listening-page' : '')
      }
      back={back}
      exitLabel={exitLabel}
      build={makeQuestions}
      manualNext
      trackActivity={false}
      mistakes
      resultStars={classPracticeStars}
      onComplete={(answers) =>
        saveScore(
          classPracticeStars(
            answers.filter((answer) => answer.right).length,
            answers.length,
          ),
        )
      }
    />
  );
}

// The part from a ':part' parameter (from 1; none is the first), as an index into `parts`.
function partIndex(part: string | undefined) {
  const partId = part ?? '1';
  return /^[1-9]\d*$/.test(partId) ? Number(partId) - 1 : -1;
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
  const practiceKey = classPracticeKey(lesson.id, direction, index + 1);
  return (
    <TranslationRound
      key={`${lesson.id}:${direction}:${index}`}
      direction={direction}
      makeQuestions={roundQuestions(direction, words, all)}
      session={classMistakeSource(practiceKey)}
      context={lesson.label}
      contextLang="ru"
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
      back={classPath(lesson.id)}
      exitLabel={t.classBackToLesson}
      saveScore={(score) => saveClassPractice(practiceKey, score)}
    />
  );
}

// A round over a part of a reading story's new words.
export function StoryTranslationPage() {
  const { folder, story: id, direction, part } = useParams();
  const story = readingStory(id);
  if (!story) return <Navigate to={readingPath} replace />;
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
  const practiceKey = storyPracticeKey(story.id, direction, index + 1);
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
      saveScore={(score) => saveStoryPractice(practiceKey, score)}
    />
  );
}
