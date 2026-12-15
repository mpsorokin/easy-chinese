import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import type { ExerciseTile } from '@/widgets/exercise-grid/model/tiles.ts';
import '@/widgets/exercise-grid/ui/exerciseGrid.css';

function Stars({ score }: { score: number }) {
  return (
    <span className="class-action-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < score ? 'is-filled' : undefined}>
          ★
        </span>
      ))}
    </span>
  );
}

function ExerciseLink({ tile }: { tile: ExerciseTile }) {
  const {
    to,
    state,
    title,
    icon,
    score,
    hint,
    art,
    numeral,
    partStart,
    label,
  } = tile;
  return (
    <Link
      className={
        'class-action' +
        (partStart ? ' class-action-part-start' : '') +
        (art ? ' class-action-art' : '')
      }
      to={to}
      state={state}
      data-exercise={tile.key}
      aria-description={
        score === undefined ? undefined : `${score} out of 5 stars`
      }
      aria-label={label}
    >
      {art}
      <span className="class-action-icon">
        <WriteIcon name={icon} />
      </span>
      <span className="class-action-title">
        {title}
        {numeral && <span className="class-action-part"> {numeral}</span>}
        {hint && <span className="class-action-hint">{hint}</span>}
      </span>
      {score !== undefined && <Stars score={score} />}
    </Link>
  );
}

// The link to the mistakes still to review; also used on its own by the radical pages.
export function MistakesLink({ to, count }: { to: string; count: number }) {
  const status = count ? t.mistakes.pending(count) : t.classNoMistakes;
  return (
    <Link
      className="class-action class-action-mistakes"
      to={to}
      aria-label={`${t.classMistakes}: ${status}`}
    >
      <span className="class-action-icon">
        <WriteIcon name="target" />
      </span>
      <span className="class-action-title">{t.classMistakes}</span>
      <span className="class-mistakes-count">{status}</span>
      <WriteIcon name="chevron" />
    </Link>
  );
}

// Tiles to a row on a wide screen, by how many there are: 5 in one row, 6 as two rows of 3.
// Any other count goes 4 to a row.
const ROW_LAYOUTS: Partial<Record<number, string>> = { 5: 'five', 6: 'three' };

// The exercise cards of every lesson (classes, stories, topics, course parts, radicals):
// part by part (3, 4 or 5 to a row on a wide screen), then the link to the mistakes
// still to review, when the lesson keeps them.
export default function ExerciseGrid({
  tiles,
  columns,
  mistakes,
}: {
  tiles: readonly ExerciseTile[];
  columns: number;
  mistakes?: { to: string; count: number };
}) {
  return (
    <div className="exercise-grid">
      <div
        className={
          columns in ROW_LAYOUTS
            ? `class-exercise-grid class-exercise-grid-${ROW_LAYOUTS[columns]}`
            : 'class-exercise-grid'
        }
      >
        {tiles.map((tile) => (
          <ExerciseLink key={tile.key} tile={tile} />
        ))}
      </div>
      {mistakes && <MistakesLink to={mistakes.to} count={mistakes.count} />}
    </div>
  );
}
