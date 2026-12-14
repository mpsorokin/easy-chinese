import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/widgets/exercise-grid/ui/exerciseGrid.css';

type IconName = ComponentProps<typeof WriteIcon>['name'];

export type ExerciseTile = {
  to: string;
  title: string;
  icon: IconName;
  score: number; // best result, 0 to 5 stars
  // Roman numeral of the part, when the words are practised in several.
  numeral?: string;
  // The first tile of a part after the first: it starts a new row.
  partStart?: boolean;
  label: string;
};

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
  const { to, title, icon, score, numeral, partStart, label } = tile;
  return (
    <Link
      className={
        partStart ? 'class-action class-action-part-start' : 'class-action'
      }
      to={to}
      aria-description={`${score} out of 5 stars`}
      aria-label={label}
    >
      <span className="class-action-icon">
        <WriteIcon name={icon} />
      </span>
      <span className="class-action-title">
        {title}
        {numeral && <span className="class-action-part"> {numeral}</span>}
      </span>
      <Stars score={score} />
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

// The exercise tiles part by part (4 or 5 to a row on a wide screen), then the link to
// the mistakes still to review.
export default function ExerciseGrid({
  tiles,
  columns,
  mistakes,
}: {
  tiles: readonly (ExerciseTile & { key: string })[];
  columns: number;
  mistakes: { to: string; count: number };
}) {
  return (
    <div className="exercise-grid">
      <div
        className={
          columns === 5
            ? 'class-exercise-grid class-exercise-grid-five'
            : 'class-exercise-grid'
        }
      >
        {tiles.map((tile) => (
          <ExerciseLink key={tile.key} tile={tile} />
        ))}
      </div>
      <MistakesLink to={mistakes.to} count={mistakes.count} />
    </div>
  );
}
