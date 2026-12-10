// '/my-classes/<n>/write[/<part>]': the copybook of a class. Every word of the part, in
// random order, is written four times, its characters in turn.
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import {
  classPracticeKey,
  classPracticeStars,
  saveClassPractice,
} from '@/entities/practice/index.ts';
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
  partNumber,
  part,
}: {
  lesson: ClassLesson;
  words: readonly HskWord[];
  partNumber: number;
  // Roman numeral of the part, when the lesson is written in several.
  part?: string;
}) {
  const navigate = useNavigate();
  // Each round starts its own series, the words in a new order; an unfinished series is
  // resumed anyway.
  const [{ round, questions }, setRound] = useState(() => ({
    round: Date.now(),
    questions: classWritingQuestions(words),
  }));
  const lessonPath = classPath(lesson.id);
  if (!questions.length) return <Navigate to={lessonPath} replace />;

  return (
    <main className="app page-frame quiz-page class-translation-page">
      <header className="quiz-head">
        <Link
          className="quiz-close"
          to={lessonPath}
          aria-label={t.classBackToLesson}
        >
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
          saveClassPractice(
            classPracticeKey(lesson.id, CLASS_WRITING, partNumber),
            score,
          );
        }}
        exitLabel={t.classBackToLesson}
        onAgain={() =>
          setRound({
            round: Date.now(),
            questions: classWritingQuestions(words),
          })
        }
        onExit={() => void navigate(lessonPath)}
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
      partNumber={index + 1}
      part={parts.length > 1 ? romanNumeral(index + 1) : undefined}
    />
  );
}
