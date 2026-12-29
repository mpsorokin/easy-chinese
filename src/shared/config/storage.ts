// Prefix of every localStorage key the app owns. Never rename it: saved progress lives there.
export const STORAGE_PREFIX = 'hanzi:';

// Every localStorage key the app owns (after the prefix), in one list, so two modules can't
// claim the same key by accident: the first normalizer given for a key is the one it keeps
// (see shared/lib/storage.ts). Each key's type and normalizer stay with the slice that owns
// it; appStore (shared/lib/appStore.ts) refuses at compile time a key missing here.
export const STORAGE_KEYS = [
  'theme', // app/theme
  'last', // entities/copybook: open character of the deck copybook
  'settings', // entities/copybook
  'strokeOrderShown', // entities/copybook
  'lastLesson', // entities/course
  'hskSelection', // entities/hanzi: characters chosen on the HSK 1 list
  'progress', // entities/practice
  'device', // entities/practice: the name this browser counts its attempts under
  'classMistakes', // entities/practice: legacy, read for migration only
  'best', // entities/practice: legacy, read for migration only
  'sessions', // entities/practice
  'vocabulary', // entities/vocabulary
  'vocabularyTimes', // entities/vocabulary: when each status was last changed
  'vocabularyDates', // entities/vocabulary: when each word became known and passed its checks
  'checksRunAt', // features/word-checks: when the pools were last looked for by hand
  'wordWriting', // entities/word-writing
  'grammarWritings', // entities/grammar: texts handed in and their assessments
  'grammarDrafts', // entities/grammar: texts not handed in yet
  'storyPath', // entities/story-path: steps passed, answers, seals
  'storyPathPlaces', // features/story-path: unfinished steps and places in the stories
  'installCardDismissed', // features/install-app
  'sync', // features/account: what the account already has
  'printOptions', // pages/hsk-level
  'readingSpeed', // pages/reading: story playback speed
  'longTextFolded', // pages/reading: the stories of a long text are folded away
  'rulePinyinHidden', // pages/reading: the grammar examples of a long text without pinyin
  'ruleEnglishHidden', // the same without English
  'recordingSpeed', // pages/reading: playback speed of the recorded stories
] as const;

// Families of keys with a variable part, such as 'last:t1:3'.
export const STORAGE_KEY_FAMILIES = [
  'last:', // entities/copybook: open character of every other set
  'hskSelection:', // entities/hanzi
  'hskWritingSelection:', // entities/hanzi
] as const;

export type StorageKey =
  | (typeof STORAGE_KEYS)[number]
  | `${(typeof STORAGE_KEY_FAMILIES)[number]}${string}`;
