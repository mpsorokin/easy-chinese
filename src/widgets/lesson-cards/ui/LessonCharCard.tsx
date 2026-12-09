import type { ReactNode } from 'react';
import type { HskChar } from '@/entities/hanzi/index.ts';
import type { Grade } from '@/entities/practice/index.ts';
import '@/widgets/lesson-cards/ui/lesson.css';

// One character of a lesson's grid: the character, `children` under it (a radical page puts
// the character's parts there), its reading, meaning and best copybook stars.
export default function LessonCharCard({
  entry,
  best,
  children,
}: {
  entry: HskChar;
  best: Grade | undefined;
  children?: ReactNode;
}) {
  return (
    <div className="lesson-card">
      <span className="lesson-c" lang="zh-Hans">
        {entry.c}
      </span>
      {children}
      <span className="lesson-py" lang="zh-Latn">
        {entry.py}
      </span>
      <span className="lesson-en">{entry.en}</span>
      {best ? <span className="lesson-stars">{'★'.repeat(best)}</span> : null}
    </div>
  );
}
