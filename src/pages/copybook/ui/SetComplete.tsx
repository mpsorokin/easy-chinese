import { Link } from 'react-router';
import { stars, t } from '@/shared/i18n/index.ts';
import {
  averageGrade,
  gradeToStars,
  type BestGrades,
} from '@/entities/practice/index.ts';
import type { CharEntry } from '@/entities/hanzi/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { ResultScreen } from '@/widgets/quiz/index.ts';
import '@/pages/copybook/ui/copybook.css';

// Copybook sets use each character's best grade, just like their exercise tile.
export default function SetComplete({
  list,
  best,
  back,
  onAgain,
}: {
  list: readonly CharEntry[];
  best: BestGrades;
  back: { to: string; label: string };
  onAgain: () => void;
}) {
  const grades = list.flatMap(({ c }) => best[c] ?? []);
  const average =
    grades.reduce<number>((sum, grade) => sum + grade, 0) /
    Math.max(1, grades.length);
  return (
    <ResultScreen
      heading={{
        kicker: back.label,
        title: t.classWriting,
        description: t.setDoneDetails(list.length),
      }}
      back={back}
      score={grades.length ? gradeToStars(averageGrade(grades)) : 0}
      outcome={t.setDoneTitle}
      stats={[
        {
          label: t.round.written,
          value: t.quizScore(grades.length, list.length),
        },
        {
          label: t.round.perfect,
          value: String(grades.filter((grade) => grade === 3).length),
        },
        {
          label: t.round.best,
          value: grades.length ? `${average.toFixed(1)} / 3` : '—',
        },
      ]}
    >
      <Link className="result-action primary" to={back.to}>
        {back.label} <WriteIcon name="arrow" />
      </Link>
      <button type="button" className="result-action" onClick={onAgain}>
        <WriteIcon name="restart" /> {t.setWriteAgain}
      </button>
      <ul className="set-complete-chars">
        {list.map((e) => (
          <li key={e.c}>
            <span className="set-complete-glyph" lang="zh-Hans">
              {e.c}
            </span>
            <span className="set-complete-stars">{stars(best[e.c] ?? 0)}</span>
          </li>
        ))}
      </ul>
    </ResultScreen>
  );
}
