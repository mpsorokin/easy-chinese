import { useCharData } from '@/entities/hanzi/index.ts';

// The character in a 米字格 practice square, its first `leading` strokes (the radical) in
// red. Drawn from the stroke paths rather than a font, so the radical is coloured stroke by
// stroke, never by clipping the glyph at a fixed width. Every radical taught so far is
// written first (entities/radical's test checks `leadingStrokes`); without `leading` no
// stroke is red. Until the strokes load,
// and if they fail to, the character shows as text.
export default function CharacterGrid({
  c,
  leading = 0,
}: {
  c: string;
  leading?: number;
}) {
  const { data } = useCharData(c);
  return (
    <span className="flashcard-char-grid" lang="zh-Hans">
      <svg viewBox="0 0 1024 1024" aria-hidden="true">
        <path
          d="M0 0L1024 1024M0 1024L1024 0M512 0V1024M0 512H1024"
          fill="none"
          stroke="var(--r-edge)"
          strokeWidth="5"
          strokeDasharray="28 18"
        />
        {/* Stroke data is y-up on a 1024 square with the baseline at 900. */}
        <g transform="translate(0 900) scale(1 -1)">
          {data?.strokes.map((d, i) => (
            <path
              key={i}
              d={d}
              fill={i < leading ? 'var(--r-red)' : 'currentColor'}
            />
          ))}
        </g>
      </svg>
      <span className={data ? 'visually-hidden' : undefined}>{c}</span>
    </span>
  );
}
