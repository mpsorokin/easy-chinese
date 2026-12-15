import { Navigate } from 'react-router';
import {
  getProgress,
  isClassSource,
  isLiveRound,
  isMistakeMode,
  sessionKey,
} from '@/entities/practice/index.ts';
import { withJourney } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import { buildMistakesReview } from '@/pages/mistakes/model/mistakeReview.ts';
import MistakesList from '@/pages/mistakes/ui/MistakesList.tsx';
import '@/pages/mistakes/ui/mistakes.css';

// Where the mistakes of one class or one story are reviewed.
export type MistakesScope = {
  source: string; // the mistakes' source prefix
  session: string;
  path: string;
  journey?: boolean;
  back: { to: string; children: string };
  context: string;
  contextLang?: string;
  // Radicals: the pile is worked through one item at a time, with flashcards over it,
  // in place of the review modes.
  drill?: { to: string; cards: string };
};

// The list of one scope's mistakes, or with a format in the address, its review round.
export default function Mistakes({
  scope,
  format,
}: {
  scope: MistakesScope;
  format: string | undefined;
}) {
  const { session, source } = scope;
  const path = withJourney(scope.path, scope.journey);
  if (format !== undefined) {
    if (!isMistakeMode(format)) return <Navigate to={path} replace />;
    return (
      <QuizPage
        key={sessionKey(format, session)}
        session={sessionKey(format, session)}
        title={t.mistakes.modes[format]}
        subtitle={<p className="mistakes-context">{t.classMistakes}</p>}
        className="mistakes-quiz"
        closeIcon={<WriteIcon name="back" />}
        back={path}
        exitLabel={t.classMistakes}
        instructions={<p className="mistakes-review-rule">{t.mistakes.rule}</p>}
        build={() =>
          buildMistakesReview(getProgress().mistakes, format, source)
        }
        trackActivity={isClassSource(source) ? 'daily' : true}
        canResume={(saved) => isLiveRound(saved, getProgress().mistakes)}
      />
    );
  }
  return <MistakesList key={path} scope={scope} />;
}
