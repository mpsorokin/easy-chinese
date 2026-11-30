import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/en.ts';
import WriteIcon from '@/shared/ui/WriteIcon.tsx';
import QuizRunner from '@/widgets/quiz/ui/QuizRunner.tsx';
import ThemeControl from '@/features/toggle-theme/ui/ThemeControl.tsx';
import {
  classLesson,
  type ClassLesson,
} from '@/entities/class-lesson/model/classLessons.ts';
import {
  classesPath,
  classPath,
  isTranslationDirection,
  type TranslationDirection,
} from '@/shared/config/paths.ts';
import {
  classTranslationQuestions,
  classTranslationWords,
} from '@/entities/class-lesson/model/classTranslation.ts';
import '@/pages/class-translation/ui/classTranslation.css';

function ClassTranslationRound({
  lesson,
  direction,
}: {
  lesson: ClassLesson;
  direction: TranslationDirection;
}) {
  const navigate = useNavigate();
  const listening = direction === 'listen-en';
  const [words] = useState(() => classTranslationWords(lesson));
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
  const { lesson: id, direction } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  if (!isTranslationDirection(direction))
    return <Navigate to={classPath(lesson.id)} replace />;
  return (
    <ClassTranslationRound
      key={`${lesson.id}:${direction}`}
      lesson={lesson}
      direction={direction}
    />
  );
}
