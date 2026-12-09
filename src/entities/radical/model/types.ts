// Shapes of the Radicals section. Types only, so the data and the build script can use them.
import type { HskChar } from '@/shared/content/index.ts';

// A character built on the radical: `part` is the other component (讠 + 兑 → 说).
export type RadicalChar = HskChar & { part: string };

export type Radical = {
  id: string; // ASCII id used in URLs and storage keys: 'yan'
  form: string; // the radical as written inside characters: 讠
  full: string; // the full character it comes from: 言
  name: string; // its Chinese name: 言字旁
  py: string; // pinyin of the name
  en: string; // what it is about
  chars: readonly RadicalChar[];
};
