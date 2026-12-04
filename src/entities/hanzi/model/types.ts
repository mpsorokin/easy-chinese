// Domain types of the character model. The content kernel lives in shared/content, drawing
// primitives in shared/strokes; both are re-exported here as part of the character model.
export type {
  CharEntry,
  CharGroup,
  HskChar,
  HskWord,
  Lesson,
} from '@/shared/content/index.ts';
export type { GridKind, StrokePaths } from '@/shared/strokes/index.ts';
