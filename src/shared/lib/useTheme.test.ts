import { describe, expect, it } from 'vitest';
import { normalizeTheme } from '@/shared/lib/useTheme.ts';

describe('normalizeTheme', () => {
  it('keeps light and dark and treats anything else as system', () => {
    expect(normalizeTheme('light')).toBe('light');
    expect(normalizeTheme('dark')).toBe('dark');
    expect(normalizeTheme('system')).toBe('system');
    expect(normalizeTheme('nope')).toBe('system');
    expect(normalizeTheme(null)).toBe('system');
  });
});
