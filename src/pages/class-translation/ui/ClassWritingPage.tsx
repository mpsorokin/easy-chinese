// '/my-classes/<n>/write[/<part>]': the copybook of a class. Every word of the part, in
// random order, is written four times, its characters in turn.
import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import {
  classMistakeSource,
  classPracticeKey,
  classPracticeStars,
  saveClassPractice,
} from '@/entities/practice/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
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
  const practiceKey = classPracticeKey(lesson.id, CLASS_WRITING, partNumber);
  return (
    <QuizPage
      session={classMistakeSource(practiceKey)}
      title={t.classWriting}
      subtitle={
        <p className="class-translation-lesson" lang="ru">
          {lesson.label}
          {part && ` · ${part}`}
        </p>
      }
      instructions={
        <p className="class-translation-instruction">
          {t.classWritingInstruction}
        </p>
      }
      className="class-translation-page"
      back={classPath(lesson.id)}
      exitLabel={t.classBackToLesson}
      build={() => classWritingQuestions(words)}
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
