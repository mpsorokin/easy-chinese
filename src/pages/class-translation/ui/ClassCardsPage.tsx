import { Navigate, useParams } from 'react-router';
import {
  classExamples,
  classLesson,
  classTranslationWords,
  wordSpeech,
} from '@/entities/class-lesson/index.ts';
import { Flashcards } from '@/widgets/flashcards/index.ts';
import { ScreenHeader } from '@/widgets/radical-header/index.ts';
import { classPath, classesPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';

// '/my-classes/<n>/cards': flashcards over the words of a class in a random order.
// Practice only: nothing is written to progress.
export default function ClassCardsPage() {
  const lesson = classLesson(useParams().lesson);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const words = classTranslationWords(lesson);
  if (!words.length) return <Navigate to={classPath(lesson.id)} replace />;
  return (
    <Flashcards
      key={lesson.id}
      cards={words.map((word) => ({
        zh: word.w,
        py: word.py,
        en: word.en,
        speech: wordSpeech(word),
        examples: classExamples(word.w, lesson.id),
      }))}
      header={(progress) => (
        <ScreenHeader
          view="cards"
          back={{ to: classPath(lesson.id), children: t.classBackToLesson }}
          kicker={t.lessonN(lesson.id)}
        >
          <h1>{t.radicalCards.title}</h1>
          {progress}
        </ScreenHeader>
      )}
    />
  );
}
