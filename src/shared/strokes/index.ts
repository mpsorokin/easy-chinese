// Stroke and grid types shared by the canvas code (draw.ts) and the character model.
// Pure types, no DOM, so node scripts can import them too.
import type { Point } from 'hanzi-writer';

// Writing-cell grid: 田 (4 lines) or 米 (8 lines).
export type GridKind = 'tian' | 'mi';

// The user's finger path per stroke in character data coordinates;
// undefined for a stroke that was not drawn (e.g. auto-completed after misses).
export type StrokePaths = (Point[] | undefined)[];
