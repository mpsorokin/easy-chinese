// The units that have content, and what their rounds are made of.
import { unit1 } from '@/entities/grammar/data/unit1/index.ts';
import { unit2 } from '@/entities/grammar/data/unit2/index.ts';
import { unit3 } from '@/entities/grammar/data/unit3/index.ts';
import {
  isSessionId,
  SESSIONS,
  type Exercise,
  type GrammarUnit,
  type SessionId,
} from '@/entities/grammar/model/types.ts';

export const GRAMMAR_UNITS: readonly GrammarUnit[] = [unit1, unit2, unit3];

export const grammarUnit = (id: string | undefined): GrammarUnit | undefined =>
  GRAMMAR_UNITS.find((unit) => unit.id === id);

// The words are chosen, heard and put in a sentence; the phrases chosen, typed and written
// from hearing (questions.ts).
const WORD_PARTS = 3;
const PHRASE_PARTS = 3;

export const partsOf = (unit: GrammarUnit, session: SessionId): number =>
  session === 'words'
    ? WORD_PARTS
    : session === 'phrases'
      ? PHRASE_PARTS
      : unit.drills[session].length;

// Every round of a unit, in the order they are done.
export const unitSessions = (unit: GrammarUnit) =>
  SESSIONS.flatMap((session) =>
    Array.from({ length: partsOf(unit, session) }, (_, i) => ({
      session,
      part: i + 1,
    })),
  );

export const unitExercises = (unit: GrammarUnit): readonly Exercise[] =>
  Object.values(unit.drills).flat(2);

// The round "<session>/<part>" names, as an address does; part 1 may be left out.
export function sessionOf(
  unit: GrammarUnit,
  session: string | undefined,
  part: string | undefined,
): { session: SessionId; part: number } | undefined {
  if (!isSessionId(session)) return undefined;
  const n = part === undefined ? 1 : Number(part);
  return Number.isInteger(n) && n >= 1 && n <= partsOf(unit, session)
    ? { session, part: n }
    : undefined;
}
