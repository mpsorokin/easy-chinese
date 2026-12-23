import type { PracticeMode } from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';

// Whose words are practised: a class lesson, a boss or a reading story. They all have the
// same rounds, flashcards and mistakes, so the practice pages take any of them.
export type PracticeUnit = {
  id: number | string; // the start of its rounds' keys (practiceKey)
  name: string;
  // The heading of its rounds and the language it is in.
  context: string;
  contextLang: string;
  back: { to: string; children: string };
  words: readonly HskWord[];
  // Where the wrong options come from when it is not just the words of the round.
  pool?: readonly HskWord[];
  parts: readonly (readonly HskWord[])[];
  modes: readonly PracticeMode[];
  lastLesson?: number; // the words are known up to this class lesson; none for a story
  locked?: boolean;
};
