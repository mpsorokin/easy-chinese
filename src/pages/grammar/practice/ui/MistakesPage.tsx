import { Navigate, useParams } from 'react-router';
import { itemQuestions, unitCard } from '@/entities/grammar/index.ts';
import {
  grammarMistakeSource,
  mistakeOf,
  mistakesSession,
  saveItemReviewed,
  saveMistakesTry,
} from '@/entities/practice/index.ts';
import { useGrammarUnit } from '@/features/grammar-practice/index.ts';
import { grammarPath, grammarUnitPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import '@/pages/grammar/practice/ui/session.css';

const g = t.grammar;
// The items of one round; the rest wait for the next.
const ROUND = 12;

// '/grammar/<unit>/practice/mistakes': the missed items of a unit, the longest waiting first.
export default function MistakesPage() {
  const state = useGrammarUnit(useParams().unit);
  const card = unitCard(state?.unit.id);
  if (!state || !card) return <Navigate to={grammarPath} replace />;
  const { unit, mistakes } = state;
  const scope = grammarMistakeSource(unit.id);
  const name = `${g.unitN(card.n)} · ${card.title}`;
  return (
    <QuizPage
      session={mistakesSession(scope)}
      title={g.mistakesTitle}
      resultHeading={{ kicker: name, title: g.mistakesTitle }}
      subtitle={<p className="grammar-round-name">{name}</p>}
      instructions={<p className="grammar-round-note">{g.mistakesHint}</p>}
      className="grammar-round"
      back={grammarUnitPath(unit.id)}
      exitLabel={g.backToUnit}
      build={() => itemQuestions(unit, mistakes).slice(0, ROUND)}
      manualNext
      readUnheard
      trackActivity="daily"
      onAnswer={(question, right) => {
        const item = mistakeOf(question);
        if (right && item) saveItemReviewed(scope, item);
      }}
      onFinish={(_grade, _stars, result) => saveMistakesTry(scope, result)}
    />
  );
}
