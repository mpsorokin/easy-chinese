import { describe, expect, it } from 'vitest';
import type { PlacedNode } from '@/features/journey/index.ts';
import {
  GLYPH,
  continueLabel,
  stepTitle,
} from '@/widgets/journey/lib/journeyLabels.ts';

const placed = (
  kind: PlacedNode['node']['kind'],
  extra: Partial<PlacedNode> = {},
): PlacedNode => ({
  node: {
    id: '1',
    kind,
    lesson: 1,
    href: '/x',
    chars: [],
    ...(kind === 'practice' ? { part: 2 } : {}),
  },
  status: { state: 'untouched', stars: 0 },
  ...extra,
});

describe('journey labels', () => {
  it('names a step and its button', () => {
    expect(GLYPH.learn).toBe('写');
    expect(stepTitle(placed('practice'))).toBe('Practice · Part 2');
    expect(stepTitle(placed('checkpoint'))).toBe('Checkpoint');
    expect(
      continueLabel(
        placed('learn', {
          status: {
            state: 'started',
            stars: 0,
            partial: { done: 1, total: 4 },
          },
        }),
      ),
    ).toBe('Resume');
    expect(continueLabel(placed('review'))).toBe('Review');
    expect(continueLabel(placed('learn'))).toBe('Continue');
  });
});
