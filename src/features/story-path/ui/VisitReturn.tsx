import { Link } from 'react-router';
import type { PathVisit } from '@/features/story-path/model/usePathVisit.ts';
import { pathStepPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/features/story-path/ui/visitBar.css';

// Stays by the player at the bottom of a story opened from a step.
export default function VisitReturn({
  visit: { chapter, step },
  onNextLines,
}: {
  visit: PathVisit;
  onNextLines: () => void;
}) {
  return (
    <div className="path-visit-return">
      <button type="button" className="btn" onClick={onNextLines}>
        {t.storyPath.nextLines}
      </button>
      <Link className="btn primary" to={pathStepPath(chapter.id, step.id)}>
        {t.storyPath.backToExercise} <WriteIcon name="arrow" />
      </Link>
    </div>
  );
}
