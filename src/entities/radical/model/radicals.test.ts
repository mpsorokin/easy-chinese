import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  RADICALS,
  exampleRuby,
  exampleSyllables,
  radicalById,
  radicalKey,
} from '@/entities/radical/index.ts';
import { normalizeProgress } from '@/entities/practice/index.ts';

describe('radicals', () => {
  it('have unique ids and complete, unique characters', () => {
    expect(new Set(RADICALS.map((r) => r.id)).size).toBe(RADICALS.length);
    for (const r of RADICALS) {
      expect(r.id).toMatch(/^[a-z]+$/);
      const chars = r.chars.map((c) => c.c);
      expect(new Set(chars).size).toBe(chars.length);
      for (const c of r.chars) {
        expect([...c.c]).toHaveLength(1);
        expect(c.part && c.py && c.en).toBeTruthy();
        // Three different sentences with the character, each translated.
        expect(c.examples).toHaveLength(3);
        expect(new Set(c.examples.map((e) => e.zh)).size).toBe(3);
        for (const e of c.examples) {
          expect(e.zh).toContain(c.c);
          expect(e.en && e.py).toBeTruthy();
          // One syllable per character, so the pinyin sits above the right one.
          const ruby = exampleRuby(e.zh, e.py);
          const han = ruby.filter(({ ch }) => /\p{Script=Han}/u.test(ch));
          expect(han.every(({ py }) => py)).toBe(true);
          expect(exampleSyllables(e.py)).toHaveLength(han.length);
        }
      }
    }
  });

  it('pair each character of an example with its syllable', () => {
    expect(exampleRuby('你说什么？', 'nǐ shuō shén me?')).toEqual([
      { ch: '你', py: 'nǐ' },
      { ch: '说', py: 'shuō' },
      { ch: '什', py: 'shén' },
      { ch: '么', py: 'me' },
      { ch: '？', py: undefined },
    ]);
  });

  it('are found by id', () => {
    expect(radicalById('yan')?.form).toBe('讠');
    expect(radicalById('nope')).toBeUndefined();
    expect(radicalKey('yan')).toBe('radical:yan');
  });

  it('have storage keys that saved progress keeps', () => {
    const lessons = Object.fromEntries(
      RADICALS.map((r) => [radicalKey(r.id), { meaning: { best: 3, at: 1 } }]),
    );
    const raw = { version: 2, chars: {}, lessons };
    expect(normalizeProgress(raw)?.lessons).toEqual(lessons);
  });

  // The flashcards colour a character's first `leadingStrokes` strokes as the radical, so
  // it must be written first in every character it teaches. hanzi-writer-data marks each
  // character's dictionary radical (radStrokes).
  it('are written first in their characters', () => {
    const dir = path.dirname(
      createRequire(import.meta.url).resolve('hanzi-writer-data/package.json'),
    );
    const read = (c: string) =>
      JSON.parse(fs.readFileSync(path.join(dir, `${c}.json`), 'utf8')) as {
        strokes: string[];
        radStrokes?: number[];
      };
    // Characters whose dictionary radical is another part, with the radical still first.
    const otherRadical = new Set(['酒']); // 酉
    for (const r of RADICALS) {
      expect(read(r.form).strokes).toHaveLength(r.leadingStrokes);
      const first = Array.from({ length: r.leadingStrokes }, (_, i) => i);
      for (const { c } of r.chars) {
        if (otherRadical.has(c)) continue;
        expect({ c, radical: read(c).radStrokes }).toEqual({
          c,
          radical: first,
        });
      }
    }
  });
});
