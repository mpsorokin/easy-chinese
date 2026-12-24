import { Navigate, useParams } from 'react-router';
import { useProgress } from '@/entities/practice/index.ts';
import {
  checkModes,
  checkReport,
  startedCheck,
} from '@/features/word-checks/index.ts';
import CardHeading from '@/pages/words/checks/ui/CardHeading.tsx';
import ReportFigures from '@/pages/words/checks/ui/ReportFigures.tsx';
import {
  checkMistakesPath,
  checkPracticePath,
  checksPath,
  CLASS_WRITING,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime } from '@/shared/lib/index.ts';
import { ExerciseGrid, practiceTiles } from '@/widgets/exercise-grid/index.ts';
import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import '@/pages/words/checks/ui/checks.css';

// '/vocabulary/checks/<pool>': the exercises of one check, its mistakes, words and results.
export default function CheckPage() {
  const { progress } = useProgress();
  const check = startedCheck(progress, useParams().pool);
  if (!check) return <Navigate to={checksPath} replace />;
  const { id, stage, title, entries, waiting, finished } = check;
  const passedAt = new Map(check.passed.map(({ word, at }) => [word, at]));
  const tiles = practiceTiles({
    owner: id,
    parts: 1,
    modes: checkModes,
    results: progress.checkPractice ?? {},
    path: (mode) => checkPracticePath(id, mode),
  }).map((tile, i) =>
    checkModes[i] === CLASS_WRITING
      ? { ...tile, hint: t.checks.optional }
      : tile,
  );

  return (
    <main className="app page-frame study-page checks-page check-page">
      <StudyPageHeader
        back={{ to: checksPath, children: t.checks.title }}
        title={title}
        description={
          finished
            ? t.checks.allPassed(t.wordStatus[stage])
            : t.checks.howToPass(t.wordStatus[stage])
        }
        kicker="检查"
        banner
        icon="target"
      />

      <section
        className="study-card checks-card"
        aria-labelledby="check-exercises"
      >
        <CardHeading
          id="check-exercises"
          icon="layers"
          title={t.exercisesLabel}
          note={t.checks.progress(check.done, check.total, waiting.length)}
        />
        <ExerciseGrid
          columns={checkModes.length}
          tiles={tiles}
          mistakes={{ to: checkMistakesPath(id), count: waiting.length }}
        />
      </section>

      <section
        className="study-card checks-card"
        aria-labelledby="check-results"
      >
        <CardHeading id="check-results" icon="chart" title={t.stats.title} />
        <ReportFigures report={checkReport(progress, check)} />
      </section>

      <section
        className="study-card checks-card checks-words"
        aria-labelledby="check-words"
      >
        <CardHeading
          id="check-words"
          icon="book"
          title={t.lessonWords(entries.length)}
        />
        <ul role="list">
          {entries.map(({ w, py, en }) => {
            const at = passedAt.get(w);
            return (
              <li key={w} data-word-status={at === undefined ? '' : stage}>
                <span>
                  <b lang="zh-Hans">{w}</b>{' '}
                  <span lang="zh-Latn-pinyin">{py}</span>
                  <span className="checks-note">{en}</span>
                </span>
                <span className="checks-word-state">
                  {at !== undefined
                    ? t.checks.passedAt(formatDateTime(at))
                    : waiting.includes(w)
                      ? t.checks.inMistakes
                      : t.checks.notPassed}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
