import { Navigate, useParams } from 'react-router';
import {
  partsOf,
  sessionOf,
  sessionQuestions,
  sessionTitle,
  unitCard,
} from '@/entities/grammar/index.ts';
import {
  grammarMistakeSource,
  practiceKey,
  savePractice,
} from '@/entities/practice/index.ts';
import {
  isRoundOpen,
  useGrammarUnit,
} from '@/features/grammar-practice/index.ts';
import { grammarPath, grammarUnitPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import '@/pages/grammar/practice/ui/session.css';

const g = t.grammar;

// '/grammar/<unit>/practice/<session>[/<part>]': one round of a unit.
export default function SessionPage() {
  const params = useParams();
  const state = useGrammarUnit(params.unit);
  const card = unitCard(params.unit);
  if (!state || !card) return <Navigate to={grammarPath} replace />;
  const { unit } = state;
  const back = grammarUnitPath(unit.id);
  const round = sessionOf(unit, params.session, params.part);
  if (!round || !isRoundOpen(state, round.session))
    return <Navigate to={back} replace />;

  const { session, part } = round;
  const key = practiceKey(unit.id, session, part);
  const boss = session === 'boss';
  const title = g.session(
    sessionTitle(unit.id, session),
    part,
    partsOf(unit, session),
  );
  const name = `${g.unitN(card.n)} · ${card.title}`;
  return (
    <QuizPage
      key={key}
      session={`${grammarMistakeSource(unit.id)}:${session}:${part}`}
      title={title}
      resultHeading={{ kicker: name, title }}
      subtitle={<p className="grammar-round-name">{name}</p>}
      instructions={boss && <p className="grammar-round-note">{g.bossIntro}</p>}
      className="grammar-round"
      back={back}
      exitLabel={g.backToUnit}
      build={() => sessionQuestions(unit, session, part)}
      manualNext
      trackActivity="daily"
      mistakes
      exam={boss}
      readUnheard={boss}
      onFinish={(_grade, stars, result) =>
        savePractice('grammar', key, stars, result)
      }
    />
  );
}
