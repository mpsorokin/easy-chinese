import { Navigate, useParams } from 'react-router';
import { radicalById, radicalKey } from '@/entities/radical/index.ts';
import {
  buildQuiz,
  isRadicalQuizKind,
  saveExercise,
} from '@/entities/practice/index.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { radicalPath, radicalsPath } from '@/shared/config/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';

// '/radicals/<id>/quiz/<exercise>': a quiz over the characters of one radical.
export default function RadicalQuizPage() {
  const params = useParams();
  const r = radicalById(params.radical);
  const ex = params.exercise;
  if (!r) return <Navigate to={radicalsPath} replace />;
  if (!isRadicalQuizKind(ex))
    return <Navigate to={radicalPath(r.id)} replace />;

  const key = radicalKey(r.id);
  return (
    <QuizPage
      // New params (back/forward between exercises) start a new quiz.
      key={`${key}:${ex}`}
      session={`${key}:${ex}`}
      title={`${t.radicalLabel} ${r.form} · ${t.exercises[ex].title}`}
      back={radicalPath(r.id)}
      exitLabel={t.radicalBack}
      // Distractors: the radical's characters first, then HSK 1.
      build={() =>
        buildQuiz(ex, {
          chars: r.chars,
          words: [],
          pool: HSK1_LEVEL,
          known: [],
        })
      }
      onFinish={(grade) => saveExercise(key, ex, grade)}
    />
  );
}
