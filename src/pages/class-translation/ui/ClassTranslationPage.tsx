import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  classPracticeKey,
  classPracticeStars,
  recordClassPractice,
  updateProgress,
} from '@/entities/progress/index.ts';
import { QuizRunner } from '@/widgets/quiz/index.ts';
import { ThemeControl } from '@/features/toggle-theme/index.ts';
import {
  classLesson,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import {
  classesPath,
  classPath,
  isTranslationDirection,
  type TranslationDirection,
} from '@/shared/config/index.ts';
import {
  classTranslationParts,
  classTranslationQuestions,
  classTranslationWords,
} from '@/entities/class-lesson/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import '@/pages/class-translation/ui/classTranslation.css';

function ClassTranslationRound({
  lesson,
  direction,
  words,
  part,
  partNumber,
}: {
  lesson: ClassLesson;
  direction: TranslationDirection;
  words: readonly HskWord[];
  // Roman numeral of the part, when the lesson is practised in several.
  part?: string;
  partNumber: number;
}) {
  const navigate = useNavigate();
  const listening = direction === 'listen-en';
  const [round, setRound] = useState(() => ({
    id: 0,
    questions: classTranslationQuestions(words, direction),
  }));
  if (!round.questions.length)
    return <Navigate to={classPath(lesson.id)} replace />;

  return (
    <main
      className={
        'app page-frame quiz-page class-translation-page' +
        (listening ? ' class-listening-page' : '')
      }
    >
      <header className="quiz-head">
        <Link className="quiz-close" to={classesPath} aria-label={t.myClasses}>
          {listening ? <WriteIcon name="back" /> : t.quizExit}
        </Link>
        <div>
          <p className="class-translation-lesson" lang="ru">
            {lesson.label}
            {part && ` · ${part}`}
          </p>
          <h1>{t.classTranslation[direction]}</h1>
        </div>
        <ThemeControl />
      </header>
      {!listening && (
        <p className="class-translation-instruction">
          {t.classChooseTranslation}
        </p>
      )}
      <QuizRunner
        key={round.id}
        questions={round.questions}
        manualNext
        resultStars={(right, total) => classPracticeStars(right, total)}
        onProgress={(answers) => {
          if (answers.length === round.questions.length) {
            const score = classPracticeStars(
              answers.filter((answer) => answer.right).length,
              answers.length,
            );
            updateProgress((progress) =>
              recordClassPractice(
                progress,
                classPracticeKey(lesson.id, direction, partNumber),
                score,
              ),
            );
          }
        }}
        exitLabel={t.myClasses}
        onAgain={() =>
          setRound({
            id: round.id + 1,
            questions: classTranslationQuestions(words, direction),
          })
        }
        onExit={() => void navigate(classesPath)}
      />
    </main>
  );
}

export default function ClassTranslationPage() {
  const { lesson: id, direction, part = '1' } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const parts = classTranslationParts(classTranslationWords(lesson));
  const index = /^[1-9]\d*$/.test(part) ? Number(part) - 1 : -1;
  const words = parts[index];
  if (!isTranslationDirection(direction) || !words)
    return <Navigate to={classPath(lesson.id)} replace />;
  return (
    <ClassTranslationRound
      key={`${lesson.id}:${direction}:${index}`}
      lesson={lesson}
      direction={direction}
      words={words}
      partNumber={index + 1}
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
    />
  );
}
