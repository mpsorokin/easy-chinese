import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  classPracticeKey,
  classPracticeStars,
  saveClassPractice,
} from '@/entities/practice/index.ts';
import { QuizRunner } from '@/widgets/quiz/index.ts';
import { ThemeControl } from '@/features/toggle-theme/index.ts';
import {
  addClassMistakes,
  classLesson,
  classMistakeQuestions,
  classMistakes,
  classPronunciationQuestions,
  questionWords,
  removeClassMistakes,
  useClassMistakes,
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

function AddToMistakes({ word, lesson }: { word: string; lesson: number }) {
  const mistakes = useClassMistakes();
  const words = questionWords(word);
  const added = words.every((item) => (mistakes[lesson] ?? []).includes(item));
  return (
    <button
      type="button"
      className="btn class-add-mistakes"
      disabled={added}
      onClick={() => addClassMistakes(lesson, words)}
    >
      {added ? t.classAddedToMistakes : t.classAddToMistakes}
    </button>
  );
}

// A practice round of a class: a translation direction over one part of its words, or
// (without `direction`) the words answered wrong before. A wrong answer adds the asked
// words to the lesson's mistakes; a right one in the mistakes round takes them off.
function ClassTranslationRound({
  lesson,
  direction,
  makeQuestions,
  part,
  partNumber,
}: {
  lesson: ClassLesson;
  direction?: TranslationDirection | typeof CLASS_PRONUNCIATION;
  makeQuestions: () => ChoiceQuestion[];
  // Roman numeral of the part, when the lesson is practised in several.
  part?: string;
  partNumber?: number;
}) {
  const navigate = useNavigate();
  const listening = direction === 'listen-en';
  const pronunciation = direction === CLASS_PRONUNCIATION;
  const title = pronunciation
    ? t.classPronunciation
    : direction
      ? t.classTranslation[direction]
      : t.classMistakes;
  const [round, setRound] = useState(() => ({
    id: 0,
    questions: makeQuestions(),
  }));
  const lessonPath = classPath(lesson.id);
  if (!round.questions.length) return <Navigate to={lessonPath} replace />;

  return (
    <main
      className={
        'app page-frame quiz-page class-translation-page' +
        (listening ? ' class-listening-page' : '')
      }
    >
      <header className="quiz-head">
        <Link
          className="quiz-close"
          to={lessonPath}
          aria-label={t.classBackToLesson}
        >
          {listening ? <WriteIcon name="back" /> : t.quizExit}
        </Link>
        <div>
          <p className="class-translation-lesson" lang="ru">
            {lesson.label}
            {part && ` · ${part}`}
          </p>
          <h1>{title}</h1>
        </div>
        <ThemeControl />
      </header>
      {!listening && (
        <p className="class-translation-instruction">
          {pronunciation
            ? t.classChoosePronunciation
            : t.classChooseTranslation}
        </p>
      )}
      <QuizRunner
        key={round.id}
        questions={round.questions}
        manualNext
        afterNext={(question) =>
          question.item ? (
            <AddToMistakes word={question.item} lesson={lesson.id} />
          ) : null
        }
        resultStars={(right, total) => classPracticeStars(right, total)}
        onAnswer={(question, right) => {
          if (!question.item) return;
          const words = questionWords(question.item);
          if (!right) addClassMistakes(lesson.id, words);
          else if (!direction) removeClassMistakes(lesson.id, words);
        }}
        onProgress={(answers) => {
          if (
            direction &&
            partNumber &&
            answers.length === round.questions.length
          ) {
            const score = classPracticeStars(
              answers.filter((answer) => answer.right).length,
              answers.length,
            );
            saveClassPractice(
              classPracticeKey(lesson.id, direction, partNumber),
              score,
            );
          }
        }}
        exitLabel={t.classBackToLesson}
        onAgain={() =>
          setRound({
            id: round.id + 1,
            questions: makeQuestions(),
          })
        }
        onExit={() => void navigate(lessonPath)}
      />
    </main>
  );
}

export default function ClassTranslationPage() {
  const { lesson: id, direction, part } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const all = classTranslationWords(lesson);
  if (direction === 'mistakes') {
    const makeQuestions = () => {
      const wrong = new Set(classMistakes(lesson.id));
      return classMistakeQuestions(
        all.filter(({ w }) => wrong.has(w)),
        all,
      );
    };
    return (
      <ClassTranslationRound
        key={`${lesson.id}:mistakes`}
        lesson={lesson}
        makeQuestions={makeQuestions}
      />
    );
  }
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
