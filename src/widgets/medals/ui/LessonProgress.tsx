import type { MedalProgress } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter } from '@/shared/ui/index.ts';
import MedalBadge from '@/widgets/medals/ui/MedalBadge.tsx';
import '@/widgets/medals/ui/medals.css';

// The progress line of a lesson or radical card: exercises passed, writing counted apart,
// and the medal once earned.
export default function LessonProgress({
  id,
  progress: { done, total, writing, medal },
}: {
  id?: string;
  progress: MedalProgress;
}) {
  return (
    <span className="lesson-medal-progress" id={id}>
      <Meter value={done} max={total} />
      <span>{t.medals.exercises(done, total)}</span>
      {writing.total > 0 && (
        <span className="lesson-medal-writing">
          {t.medals.writing(writing.done, writing.total)}
        </span>
      )}
      {medal && <MedalBadge medal={medal} />}
    </span>
  );
}
