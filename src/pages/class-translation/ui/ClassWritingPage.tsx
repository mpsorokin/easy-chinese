// '/my-classes/<n>/write[/<part>]': the copybook of a class. Every word of the part, in
// random order, is written four times, its characters in turn.
import { Navigate, useParams } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import {
  classMistakeSource,
  practiceKey,
  savePractice,
} from '@/entities/practice/index.ts';
import PracticeRound from '@/pages/class-translation/ui/PracticeRound.tsx';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';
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
  const roundKey = practiceKey(lesson.id, CLASS_WRITING, partNumber);
  return (
    <PracticeRound
      session={classMistakeSource(roundKey)}
      title={t.classWriting}
      context={lesson.label}
      contextLang="ru"
      part={part}
      instructions={
        <p className="class-translation-instruction">
          {t.classWritingInstruction}
        </p>
      }
      className="class-translation-page"
      back={classPath(lesson.id)}
      exitLabel={t.classBackToLesson}
      build={() => classWritingQuestions(words)}
      saveScore={(score, result) =>
        savePractice('class', roundKey, score, result)
      }
    />
  );
}

export default function ClassWritingPage() {
  const { lesson: id, part } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const all = classTranslationWords(lesson);
  const parts = classTranslationParts(all);
  const index = partIndex(part);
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
