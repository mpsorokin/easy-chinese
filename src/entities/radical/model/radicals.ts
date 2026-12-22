// The radicals of the Radicals section, in the order they are listed.
// Kept free of app modules (relative value imports), so scripts/build-data.ts can read it.
import { bei } from '../data/bei.ts';
import { kou } from '../data/kou.ts';
import { shui } from '../data/shui.ts';
import { yan } from '../data/yan.ts';
import type { Radical } from '@/entities/radical/model/types.ts';

export const RADICALS: readonly Radical[] = [yan, shui, kou, bei];

// A radical's characters as plain strings, in its order.
export const radicalChars = (r: Radical) => r.chars.map((c) => c.c);

export const radicalById = (id: string | undefined) =>
  RADICALS.find((r) => r.id === id);

// Storage key of a radical's exercise results, beside the lessons' ("radical:yan").
export const radicalKey = (id: string) => `radical:${id}`;

// An example's pinyin as syllables, punctuation dropped: one per Han character of its sentence.
export const exampleSyllables = (py: string) =>
  py
    .replace(/[?.!,;:]/g, '')
    .split(' ')
    .filter(Boolean);

const HAN = /\p{Script=Han}/u;

// An example's sentence split for pinyin above each character: every character with its
// syllable (`py` undefined for punctuation).
export function exampleRuby(zh: string, py: string) {
  const syllables = exampleSyllables(py);
  let next = 0;
  return [...zh].map((ch) => ({
    ch,
    py: HAN.test(ch) ? syllables[next++] : undefined,
  }));
}

// "讠 + 兑 → 说" (entities/practice's radical questions reveal the same).
export const decomposition = (r: Radical, c: Radical['chars'][number]) =>
  `${r.form} + ${c.part} → ${c.c}`;
