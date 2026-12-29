// The grammar rounds left unfinished on this device, as Home offers them. Only names are needed
// here: the units themselves are heavy and come later (openRounds.ts).
import {
  isSessionId,
  sessionTitle,
  unitCard,
  type SessionId,
} from '@/entities/grammar/index.ts';
import { parseGrammarRound, type Sessions } from '@/entities/practice/index.ts';
import { savedRound } from '@/features/journey/index.ts';
import { grammarSessionPath } from '@/shared/config/index.ts';

export type GrammarRound = {
  key: string; // of the saved round
  unit: string;
  unitNumber: number;
  session: SessionId;
  part: number;
  title: string;
  href: string;
  at: number;
  done: number;
  total: number;
};

// The latest first.
export const savedGrammarRounds = ({ quiz }: Sessions): GrammarRound[] =>
  Object.entries(quiz)
    .flatMap(([key, saved]): GrammarRound[] => {
      const round = parseGrammarRound(key);
      const card = unitCard(round?.unit);
      const state = savedRound(saved);
      if (!round || !card || !state || !isSessionId(round.session)) return [];
      const { session, part } = round;
      return [
        {
          key,
          unit: card.id,
          unitNumber: card.n,
          session,
          part,
          title: sessionTitle(card.id, session),
          href: grammarSessionPath(card.id, session, part),
          ...state,
        },
      ];
    })
    .sort((a, b) => b.at - a.at);
