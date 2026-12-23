import { Navigate } from 'react-router';
import { isClassSource, saveMistakesTry } from '@/entities/practice/index.ts';
import {
  withJourney,
  type ClassOwner,
  type PracticeMode,
} from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { drillModes, wordQuestion } from '@/pages/mistakes/model/wordDrill.ts';
import MistakeDrill from '@/pages/mistakes/ui/MistakeDrill.tsx';
import MistakesList from '@/pages/mistakes/ui/MistakesList.tsx';

// Where the mistakes of one class, boss or story are worked through.
export type MistakesScope = {
  source: string;
  words: readonly HskWord[];
  pool?: readonly HskWord[]; // where wrong options come from, if not from `words`
  modes: readonly PracticeMode[]; // its types of exercise
  path: string;
  journey?: boolean;
  back: { to: string; children: string };
  context: string;
  contextLang?: string;
  // Whose printed results count the finished queues; stories have none.
  results?: { id: ClassOwner; name: string };
};

// The list of one scope's mistakes, or with 'drill' in the address, working through it.
export default function Mistakes({
  scope,
  format,
}: {
  scope: MistakesScope;
  format: string | undefined;
}) {
  const {
    source,
    words,
    pool = words,
    modes,
    context,
    contextLang,
    results,
  } = scope;
  const path = withJourney(scope.path, scope.journey);
  if (format === undefined) return <MistakesList key={path} scope={scope} />;
  if (format !== 'drill') return <Navigate to={path} replace />;
  return (
    <MistakeDrill
      key={path}
      title={
        <>
          <span lang={contextLang}>{context}</span> · {t.mistakes.drill}
        </>
      }
      back={path}
      scope={source}
      entries={words}
      itemOf={({ w }) => w}
      steps={drillModes(modes)}
      ask={(mode, word, waiting) => wordQuestion(mode, word, pool, waiting)}
      onQueueDone={results && ((result) => saveMistakesTry(results.id, result))}
      trackActivity={isClassSource(source) ? 'daily' : true}
    />
  );
}
