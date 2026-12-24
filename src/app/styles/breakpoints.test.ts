import { expect, it } from 'vitest';

const sheets = import.meta.glob<string>('/src/**/*.css', {
  eager: true,
  query: '?raw',
  import: 'default',
});

// The widths the layout changes at (README.md, "Quick tweaks"): custom properties do not
// work in @media, so nothing else keeps them few. Container queries choose their own.
const BREAKPOINTS = [370, 420, 620, 760, 850, 1140];

it('changes the layout only at the agreed screen widths', () => {
  expect(Object.keys(sheets).length).toBeGreaterThan(0);
  const allowed = BREAKPOINTS.flatMap((px) => [
    `width < ${px}px`,
    `width >= ${px}px`,
  ]);
  for (const [file, css] of Object.entries(sheets))
    for (const [query] of css.matchAll(/^@media [^{]*/gm))
      for (const [, width] of query.matchAll(/\(([^)]*\bwidth\b[^)]*)\)/g))
        expect(allowed, `${file}: ${query}`).toContain(width);
});
