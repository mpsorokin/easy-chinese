import { Navigate, useParams } from 'react-router';
import { lessonChars, lessonWords } from '@/entities/hanzi/index.ts';
import { lessonKey } from '@/entities/practice/index.ts';
import { isExercise } from '@/entities/exercise/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { useTopicParams } from '@/entities/course/index.ts';
import { lessonPath, levelPath } from '@/shared/config/index.ts';
import { ExerciseQuiz } from '@/widgets/quiz/index.ts';

// A quiz exercise of a topic lesson (the writing exercise runs in the copybook instead).
export default function ExercisePage() {
  const { level, idx, lesson } = useTopicParams();
  const ex = useParams().exercise;

  if (!level) return <Navigate to="/" replace />;
  if (!lesson) return <Navigate to={levelPath(level.id)} replace />;
  if (!isExercise(ex) || ex === 'write')
    return <Navigate to={lessonPath(level.id, lesson.id)} replace />;

  return (
    <ExerciseQuiz
      key={`${level.id}:${lesson.id}:${ex}`}
      progressKey={lessonKey(level.id, lesson.id)}
      exercise={ex}
      resultContext={t.lessonN(lesson.id)}
      title={`${t.lessonN(lesson.id)} · ${t.exercises[ex].title}`}
      back={lessonPath(level.id, lesson.id)}
      // Distractors come from the lesson first, then the level; the word quiz's tiles
      // use every character of the topics so far.
      input={() => ({
        chars: lessonChars(level, idx),
        words: lessonWords(level, idx),
        pool: level,
        known: level.lessons.slice(0, idx + 1).flatMap((l) => l.chars),
      })}
    />
  );
}
