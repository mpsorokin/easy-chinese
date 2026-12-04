import { Navigate, useParams } from 'react-router';
import { coursePart, courseWords } from '@/entities/course/index.ts';
import { buildQuiz, isExercise } from '@/entities/practice/index.ts';
import { courseLessonKey } from '@/entities/practice/index.ts';
import { saveExercise } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { useCourseParams } from '@/entities/course/index.ts';
import { courseLessonPath, levelLessonsPath } from '@/shared/config/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';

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
    <QuizPage
      // New params (back/forward between exercises) start a new quiz.
      key={`${level.id}:${lesson.id}:${part}:${ex}`}
      session={`${courseLessonKey(level.id, lesson.id, part)}:${ex}`}
      title={`${t.lessonN(lesson.id)} · ${t.partN(part)} · ${t.exercises[ex].title}`}
      back={courseLessonPath(level.id, lesson.id)}
      // Questions over one part; distractors come from the part first, then the level.
      build={() =>
        buildQuiz(ex, {
          chars,
          words: courseWords(lesson, part),
          pool: level,
          known: chars.map((c) => c.c),
        })
      }
      onFinish={(grade) =>
        saveExercise(courseLessonKey(level.id, lesson.id, part), ex, grade)
      }
    />
  );
}
