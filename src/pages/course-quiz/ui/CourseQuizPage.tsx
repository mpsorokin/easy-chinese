import { Navigate, useParams } from 'react-router';
import {
  coursePart,
  courseWords,
  useCourseParams,
} from '@/entities/course/index.ts';
import { courseLessonKey } from '@/entities/practice/index.ts';
import { isExercise } from '@/entities/exercise/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { courseLessonPath, levelLessonsPath } from '@/shared/config/index.ts';
import { ExerciseQuiz } from '@/widgets/quiz/index.ts';

// A quiz exercise of a lesson in the Lessons tab (writing runs in the copybook instead).
export default function CourseQuizPage() {
  const { level, lesson, part } = useCourseParams();
  const ex = useParams().exercise;

  if (!level) return <Navigate to="/" replace />;
  if (!lesson) return <Navigate to={levelLessonsPath(level.id)} replace />;
  const chars = coursePart(lesson, part);
  if (!chars?.length || !isExercise(ex) || ex === 'write')
    return <Navigate to={courseLessonPath(level.id, lesson.id)} replace />;

  return (
    <ExerciseQuiz
      key={`${level.id}:${lesson.id}:${part}:${ex}`}
      progressKey={courseLessonKey(level.id, lesson.id, part)}
      exercise={ex}
      resultContext={`${t.lessonN(lesson.id)} · ${t.partN(part)}`}
      title={`${t.lessonN(lesson.id)} · ${t.partN(part)} · ${t.exercises[ex].title}`}
      back={courseLessonPath(level.id, lesson.id)}
      // Questions over one part; distractors come from the part first, then the level.
      input={() => ({
        chars,
        words: courseWords(lesson, part),
        pool: level,
        known: chars.map((c) => c.c),
      })}
    />
  );
}
