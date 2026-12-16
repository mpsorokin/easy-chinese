import { Navigate, useParams } from 'react-router';
import { radicalById, radicalKey } from '@/entities/radical/index.ts';
import { isRadicalQuizKind } from '@/entities/exercise/index.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { radicalPath, radicalsPath } from '@/shared/config/index.ts';
import { ExerciseQuiz } from '@/widgets/quiz/index.ts';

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
    <ExerciseQuiz
      key={`${key}:${ex}`}
      progressKey={key}
      exercise={ex}
      backLabel={`${t.radicalLabel} ${r.form}`}
      title={t.exercises[ex].title}
      back={radicalPath(r.id)}
      exitLabel={t.radicalBack}
      mistakes
      // Distractors: the radical's characters first, then HSK 1.
      input={() => ({ chars: r.chars, words: [], pool: HSK1_LEVEL, known: [] })}
    />
  );
}
