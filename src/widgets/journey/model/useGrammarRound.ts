import { useEffect, useMemo, useState } from 'react';
import { loadSessions, type Progress } from '@/entities/practice/index.ts';
import { loadOptional } from '@/shared/lib/index.ts';
import { savedGrammarRounds } from '@/widgets/journey/model/grammarRounds.ts';

// The grammar round left last that can be gone on with. It is offered at once, and gives way to
// another if it turns out to be closed or gone, which is rare: a word set back from Known.
export function useGrammarRound(progress: Progress) {
  const [sessions] = useState(() => loadSessions());
  const rounds = useMemo(() => savedGrammarRounds(sessions), [sessions]);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    if (!rounds.length) return;
    let left = false;
    // Offline without the file, the page of the round still checks it.
    void loadOptional(() => import('@/widgets/journey/model/openRounds.ts'))
      .then(({ isOpen }) => {
        if (left) return;
        setClosed(
          new Set(
            rounds
              .filter((round) => !isOpen(round, progress))
              .map(({ key }) => key),
          ),
        );
      })
      .catch(() => {});
    return () => {
      left = true;
    };
  }, [rounds, progress]);

  return rounds.find(({ key }) => !closed.has(key));
}
