import { describe, expect, it } from 'vitest';
import {
  RADICALS,
  RADICAL_SUMMARY,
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
      }
    }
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

  it('match the counts the home page shows', () => {
    expect(RADICAL_SUMMARY).toEqual({
      radicals: RADICALS.length,
      chars: RADICALS.reduce((n, r) => n + r.chars.length, 0),
    });
  });
});
