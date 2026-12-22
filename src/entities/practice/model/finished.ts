import { createSignal } from '@/shared/lib/index.ts';

// Tells the rest of the app that some practice is over and its results are saved, so they can
// be sent to the account (features/account). Single answers are not announced.
export type Finished =
  | 'round' // a whole round, or a lesson's dialogues
  | 'item'; // one character of a copybook, one mistake: more usually follow

const finished = createSignal<[what: Finished]>();

// Returns a function that unsubscribes.
export const onFinished = finished.subscribe;

// Call it after saving.
export const announceFinished = finished.emit;
