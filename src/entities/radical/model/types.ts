// Shapes of the Radicals section. Types only, so the data and the build script can use them.
import type { HskChar } from '@/shared/content/index.ts';

// A short sentence with the character, shown on the back of its flashcard.
// Pinyin by syllable, with the spoken readings of 一 and 不 and neutral tones.
export type RadicalExample = { zh: string; py: string; en: string };

// A character built on the radical: `part` is the other component (讠 + 兑 → 说);
// `examples`: three sentences that use it.
export type RadicalChar = HskChar & {
  part: string;
  examples: readonly RadicalExample[];
};

export type Radical = {
  id: string; // ASCII id used in URLs and storage keys: 'yan'
  form: string; // the radical as written inside characters: 讠
  leadingStrokes: number; // strokes of the component at the start of each character
  full: string; // the full character it comes from: 言
  name: string; // its Chinese name: 言字旁
  py: string; // pinyin of the name
  en: string; // what it is about
  chars: readonly RadicalChar[];
};
