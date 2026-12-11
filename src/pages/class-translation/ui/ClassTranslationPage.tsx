import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  classMistakeSource,
  classPracticeKey,
  classPracticeStars,
  saveClassPractice,
} from '@/entities/practice/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import {
  classLesson,
  classPronunciationQuestions,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import {
  classesPath,
  CLASS_PRONUNCIATION,
  classPath,
  isTranslationDirection,
  type TranslationDirection,
} from '@/shared/config/index.ts';
import {
  classTranslationParts,
  classTranslationQuestions,
  classTranslationWords,
} from '@/entities/class-lesson/index.ts';
import type { ChoiceQuestion } from '@/entities/practice/index.ts';
import '@/pages/class-translation/ui/classTranslation.css';

function ClassTranslationRound({
  lesson,
  direction,
  makeQuestions,
  part,
  partNumber,
}: {
  lesson: ClassLesson;
  direction: TranslationDirection | typeof CLASS_PRONUNCIATION;
  makeQuestions: () => ChoiceQuestion[];
  // Roman numeral of the part, when the lesson is practised in several.
  part?: string;
  partNumber: number;
}) {
  const listening = direction === 'listen-en';
  const pronunciation = direction === CLASS_PRONUNCIATION;
  const title = pronunciation
    ? t.classPronunciation
    : t.classTranslation[direction];
  const practiceKey = classPracticeKey(lesson.id, direction, partNumber);

  return (
    <QuizPage
      session={classMistakeSource(practiceKey)}
      title={title}
      subtitle={
        <p className="class-translation-lesson" lang="ru">
          {lesson.label}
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
      back={classPath(lesson.id)}
      exitLabel={t.classBackToLesson}
      build={makeQuestions}
      manualNext
      trackActivity={false}
      mistakes
      resultStars={classPracticeStars}
      onComplete={(answers) =>
        saveClassPractice(
          practiceKey,
          classPracticeStars(
            answers.filter((answer) => answer.right).length,
            answers.length,
          ),
        )
      }
    />
  );
}

export default function ClassTranslationPage() {
  const { lesson: id, direction, part } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const all = classTranslationWords(lesson);
  const parts = classTranslationParts(all);
  const partId = part ?? '1';
  const index = /^[1-9]\d*$/.test(partId) ? Number(partId) - 1 : -1;
  const words = parts[index];
  const pronunciation = direction === CLASS_PRONUNCIATION;
  if (!(pronunciation || isTranslationDirection(direction)) || !words)
    return <Navigate to={classPath(lesson.id)} replace />;
  return (
    <ClassTranslationRound
      key={`${lesson.id}:${direction}:${index}`}
      lesson={lesson}
      direction={direction}
      makeQuestions={() =>
        pronunciation
          ? classPronunciationQuestions(words, all)
          : classTranslationQuestions(words, direction)
      }
      partNumber={index + 1}
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
    />
  );
}
