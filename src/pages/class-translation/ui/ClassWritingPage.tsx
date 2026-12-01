// '/my-classes/<n>/write[/<part>]': the copybook of a class. Every character of the part's
// words is written four times, then every word of several characters twice.
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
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
  classTranslationParts,
  classTranslationWords,
  classWritingQuestions,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  CLASS_WRITING,
  classesPath,
  classPath,
} from '@/shared/config/index.ts';
import '@/pages/class-translation/ui/classTranslation.css';

function ClassWritingRound({
  lesson,
  words,
  lessonWords,
  partNumber,
  part,
}: {
  lesson: ClassLesson;
  words: readonly HskWord[];
  lessonWords: readonly HskWord[];
  partNumber: number;
  // Roman numeral of the part, when the lesson is written in several.
  part?: string;
}) {
  const navigate = useNavigate();
  const [questions] = useState(() => classWritingQuestions(words, lessonWords));
  // Each round starts its own series; an unfinished one is resumed anyway.
  const [round, setRound] = useState(() => Date.now());
  if (!questions.length) return <Navigate to={classPath(lesson.id)} replace />;

  return (
    <main className="app page-frame quiz-page class-translation-page">
      <header className="quiz-head">
        <Link className="quiz-close" to={classesPath} aria-label={t.myClasses}>
          {t.quizExit}
        </Link>
        <div>
          <p className="class-translation-lesson" lang="ru">
            {lesson.label}
            {part && ` · ${part}`}
          </p>
          <h1>{t.classWriting}</h1>
        </div>
        <ThemeControl />
      </header>
      <p className="class-translation-instruction">
        {t.classWritingInstruction}
      </p>
      <QuizRunner
        key={round}
        roundId={`class:${lesson.id}:${partNumber}:${round}`}
        questions={questions}
        resultStars={(right, total) => classPracticeStars(right, total)}
        onProgress={(answers) => {
          if (answers.length !== questions.length) return;
          const score = classPracticeStars(
            answers.filter((answer) => answer.right).length,
            answers.length,
          );
          updateProgress((progress) =>
            recordClassPractice(
              progress,
              classPracticeKey(lesson.id, CLASS_WRITING, partNumber),
              score,
            ),
          );
        }}
        exitLabel={t.myClasses}
        onAgain={() => setRound(Date.now())}
        onExit={() => void navigate(classesPath)}
      />
    </main>
  );
}

export default function ClassWritingPage() {
  const { lesson: id, part = '1' } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const all = classTranslationWords(lesson);
  const parts = classTranslationParts(all);
  const index = /^[1-9]\d*$/.test(part) ? Number(part) - 1 : -1;
  const words = parts[index];
  if (!words?.length) return <Navigate to={classPath(lesson.id)} replace />;
  return (
    <ClassWritingRound
      key={`${lesson.id}:${index}`}
      lesson={lesson}
      words={words}
      lessonWords={all}
      partNumber={index + 1}
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
    />
  );
}
