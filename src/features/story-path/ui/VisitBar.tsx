import {
  lineRangesLabel,
  type PathVisit,
} from '@/features/story-path/model/usePathVisit.ts';
import { t } from '@/shared/i18n/index.ts';
import '@/features/story-path/ui/visitBar.css';

// Over a story opened from a step: what the step looks at. The way back is by the player
// (VisitReturn), within reach from any line.
export default function VisitBar({
  visit: { chapter, step, lines },
}: {
  visit: PathVisit;
}) {
  return (
    <aside className="path-visit">
      <b>
        {t.storyPath.visit(chapter.lesson)} · {step.title}
      </b>
      <p>{t.storyPath.visitLines(lineRangesLabel(lines))}</p>
    </aside>
  );
}
