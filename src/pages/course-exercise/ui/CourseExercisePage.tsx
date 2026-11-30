import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { exerciseLines, isLinesExercise } from '@/entities/course/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { courseLessonPath } from '@/shared/config/index.ts';
import { useCourseParams } from '@/entities/course/index.ts';
import { DialogueReader } from '@/widgets/dialogue-reader/index.ts';
import { WordStatusControl } from '@/features/word-status/index.ts';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';

export default function CourseExercisePage() {
  const { level, lesson } = useCourseParams();
  const exercise = useParams().exercise;
  const [shown, setShown] = useState(false); // pinyin and English start hidden
  const statuses = useWordStatuses();

  const lines =
    lesson && isLinesExercise(exercise)
      ? exerciseLines(lesson, exercise)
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
      shown={shown}
      onToggle={() => setShown((v) => !v)}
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
