import { Suspense, use } from 'react';
import { Navigate, useParams } from 'react-router';
import {
  isLinesExercise,
  loadDialogues,
  wordLines,
} from '@/entities/course/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { courseLessonPath } from '@/shared/config/index.ts';
import { useCourseParams } from '@/entities/course/index.ts';
import { DialogueReader } from '@/widgets/dialogue-reader/index.ts';
import { WordStatusControl } from '@/features/word-status/index.ts';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';

// The lesson's dialogues come in their own chunk (loadDialogues).
export default function CourseExercisePage() {
  return (
    <Suspense fallback={null}>
      <CourseExercise />
    </Suspense>
  );
}

function CourseExercise() {
  const { level, lesson } = useCourseParams();
  const exercise = useParams().exercise;
  const statuses = useWordStatuses();

  const lines =
    lesson && isLinesExercise(exercise)
      ? exercise === 'words'
        ? wordLines(lesson)
        : use(loadDialogues(lesson.id))[exercise]
      : undefined;
  if (!level || !lesson || !isLinesExercise(exercise) || !lines?.length)
    return <Navigate to="/" replace />;

  return (
    <DialogueReader
      title={t.courseExercises(exercise)}
      subtitle={<span lang="zh-Hans">{t.courseExerciseChinese(exercise)}</span>}
      lines={lines}
      backTo={courseLessonPath(level.id, lesson.id)}
      backLabel={t.lessonN(lesson.id)}
      afterLine={
        exercise === 'words'
          ? (word) =>
              vocabularyEntry(word) && (
                <WordStatusControl word={word} status={statuses[word]} />
              )
          : undefined
      }
    />
  );
}
