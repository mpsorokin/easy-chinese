import { Navigate, useParams } from 'react-router';
import {
  classExamples,
  classLesson,
  classTranslationParts,
  classTranslationWords,
  wordSpeech,
} from '@/entities/class-lesson/index.ts';
import { Flashcards } from '@/widgets/flashcards/index.ts';
import { ScreenHeader } from '@/widgets/radical-header/index.ts';
import { classPath, classesPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';

// '/my-classes/<n>/cards[/<part>]': flashcards over a part of the words of a class (the
// same parts as the rounds') in a random order.
// Practice only: nothing is written to progress.
export default function ClassCardsPage() {
  const { lesson: id, part } = useParams();
  const lesson = classLesson(id);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const parts = classTranslationParts(classTranslationWords(lesson));
  const index = partIndex(part);
  const words = parts[index];
  if (!words?.length) return <Navigate to={classPath(lesson.id)} replace />;
  return (
    <Flashcards
      key={`${lesson.id}:${index}`}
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
          kicker={
            parts.length > 1
              ? `${t.lessonN(lesson.id)} · ${t.classJourneyPart(romanNumeral(index + 1))}`
              : t.lessonN(lesson.id)
          }
        >
          <h1>{t.radicalCards.title}</h1>
          {progress}
        </ScreenHeader>
      )}
    />
  );
}
