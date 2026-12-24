import { Navigate, useParams } from 'react-router';
import {
  itemText,
  MISTAKE_STEPS,
  mistakeQuestion,
  unitCard,
} from '@/entities/grammar/index.ts';
import {
  grammarMistakeQueues,
  grammarMistakeSource,
} from '@/entities/practice/index.ts';
import { useGrammarUnit } from '@/features/grammar-practice/index.ts';
import { grammarPath, grammarUnitPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import MistakeDrill from '@/pages/mistakes/ui/MistakeDrill.tsx';

const g = t.grammar;

// '/grammar/<unit>/practice/mistakes': the missed items of a unit, the longest waiting first.
export default function GrammarMistakesPage() {
  const state = useGrammarUnit(useParams().unit);
  const card = unitCard(state?.unit.id);
  if (!state || !card) return <Navigate to={grammarPath} replace />;
  const { unit, mistakes } = state;
  return (
    <MistakeDrill
      key={unit.id}
      title={`${g.unitN(card.n)} · ${g.mistakesTitle}`}
      rule={g.mistakesHint}
      back={grammarUnitPath(unit.id)}
      backLabel={g.backToUnit}
      className="grammar-mistakes"
      scope={grammarMistakeSource(unit.id)}
      sessions={grammarMistakeQueues(unit.id)}
      entries={mistakes}
      itemOf={(item) => item}
      labelOf={(item) => itemText(unit, item) ?? item}
      steps={MISTAKE_STEPS}
      ask={(step, item, waiting) => mistakeQuestion(step, unit, item, waiting)}
      trackActivity="daily"
      manualNext
      readUnheard
    />
  );
}
