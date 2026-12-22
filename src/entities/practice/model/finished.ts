// Tells the rest of the app that some practice is over and its results are saved, so they can
// be sent to the account (features/account). Single answers are not announced.
export type Finished =
  | 'round' // a whole round, or a lesson's dialogues
  | 'item'; // one character of a copybook, one mistake: more usually follow

const listeners = new Set<(what: Finished) => void>();

export function onFinished(listener: (what: Finished) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Call it after saving.
export const announceFinished = (what: Finished): void =>
  listeners.forEach((listener) => listener(what));
