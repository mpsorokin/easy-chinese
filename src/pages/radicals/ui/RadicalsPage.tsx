import { Link, Navigate, useParams } from 'react-router';
import {
  RADICALS,
  decomposition,
  radicalById,
  radicalChars,
  radicalKey,
} from '@/entities/radical/index.ts';
import type { Radical } from '@/entities/radical/index.ts';
import {
  RADICAL_EXERCISES,
  exerciseSummary,
  pendingItems,
  radicalMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import { copybookStart } from '@/entities/course/index.ts';
import { LessonCharCard, LessonToolbar } from '@/widgets/lesson-cards/index.ts';
import { ExerciseGrid, lessonTiles } from '@/widgets/exercise-grid/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { canSpeak, speakChinese } from '@/shared/lib/index.ts';
import {
  radicalCardsPath,
  radicalMistakesPath,
  radicalPath,
  radicalQuizPath,
  radicalWritePath,
  radicalsPath,
} from '@/shared/config/index.ts';
import '@/shared/ui/page.css';
import '@/widgets/lesson-cards/ui/lesson.css';
import '@/pages/radicals/ui/radicals.css';

// A radical's exercise cards: results, how many passed, characters written.
function useRadicalSummary(r: Radical) {
  const { progress } = useProgress();
  const chars = radicalChars(r);
  return {
    chars,
    ...exerciseSummary(progress, radicalKey(r.id), chars, RADICAL_EXERCISES),
  };
}

function RadicalCard({ r }: { r: Radical }) {
  const { passed, total } = useRadicalSummary(r);
  return (
    <li>
      <Link
        className={'lesson-ex radical-card' + (passed === total ? ' done' : '')}
        to={radicalPath(r.id)}
      >
        <span className="lesson-ex-tile radical-tile" lang="zh-Hans">
          {r.form}
        </span>
        <span className="lesson-ex-copy">
          <b>
            <span lang="zh-Latn">{r.py}</span>{' '}
            <span lang="zh-Hans">({r.name})</span>
          </b>
          <span className="lesson-ex-hint">
            {r.en} · {t.radicalCharCount(r.chars.length)}
          </span>
          <span className="radical-card-progress">
            <Meter value={passed} max={total} />
            <span>{t.exercisesDone(passed, total)}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}

const speechAvailable = canSpeak();

function RadicalList() {
  return (
    <main className="app page-frame lesson-page radicals-page">
      <header className="lesson-head">
        <LessonToolbar to="/">{t.homeLabel}</LessonToolbar>
        <p className="lesson-kicker" lang="zh-Hans">
          部首
        </p>
        <h1>{t.radicals}</h1>
        <p className="radicals-intro">{t.radicalsIntro}</p>
      </header>
      <section className="lesson-section">
        <ul className="radicals-list" role="list">
          {RADICALS.map((r) => (
            <RadicalCard key={r.id} r={r} />
          ))}
        </ul>
      </section>
    </main>
  );
}

function RadicalView({ r }: { r: Radical }) {
  const { best, progress } = useProgress();
  const { chars, results, passed, total, written } = useRadicalSummary(r);

  return (
    <main className="app page-frame lesson-page radicals-page">
      <header className="lesson-head">
        <LessonToolbar to={radicalsPath}>{t.radicals}</LessonToolbar>
        <p className="lesson-kicker">{t.radicalLabel}</p>
        <h1>
          <span lang="zh-Hans">{r.form}</span> ·{' '}
          <span lang="zh-Latn">{r.py}</span>
        </h1>
        <div className="lesson-overview">
          <span className="lesson-counts">
            <WriteIcon name="book" className="lesson-icon" />
            <span lang="zh-Hans">{r.name}</span>&nbsp;·&nbsp;{r.en}
          </span>
          <div className="lesson-summary-progress">
            <span>{t.radicalProgress}</span>
            <Meter value={passed} max={total} />
            <span>{t.exercisesDone(passed, total)}</span>
          </div>
        </div>
      </header>

      <section className="lesson-section">
        <h2>{t.radicalChars(r.chars.length)}</h2>
        <div className="lesson-grid">
          {r.chars.map((e) => (
            <LessonCharCard key={e.c} entry={e} best={best[e.c]}>
              <span className="radical-parts" lang="zh-Hans">
                {decomposition(r, e)}
              </span>
              {speechAvailable && (
                <button
                  type="button"
                  className="radical-audio"
                  lang="en"
                  onClick={() => speakChinese(e.c)}
                  aria-label={t.listenCharacter(e.c)}
                >
                  <WriteIcon name="volume" />
                </button>
              )}
            </LessonCharCard>
          ))}
        </div>
      </section>

      <section className="lesson-section">
        <h2>{t.exercisesLabel}</h2>
        <ExerciseGrid
          columns={RADICAL_EXERCISES.length + 1}
          tiles={[
            // Flashcards first: practice only, so no stars.
            {
              key: 'cards',
              to: radicalCardsPath(r.id),
              title: t.radicalCards.title,
              icon: 'layers',
              hint: t.radicalCards.hint,
              label: t.radicalCards.title,
            },
            ...lessonTiles({
              exercises: RADICAL_EXERCISES,
              results,
              written,
              totalChars: chars.length,
              writeStart: copybookStart(progress, chars),
              path: (ex) =>
                ex === 'write'
                  ? radicalWritePath(r.id)
                  : radicalQuizPath(r.id, ex),
            }),
          ]}
          mistakes={{
            to: radicalMistakesPath(r.id),
            // Characters, each once however often it was missed.
            count: pendingItems(progress.mistakes, radicalMistakeSource(r.id))
              .length,
          }}
        />
      </section>
    </main>
  );
}

// '/radicals': the list of radicals; '/radicals/<id>': one radical, its characters and exercises.
export default function RadicalsPage() {
  const { radical: id } = useParams();
  if (!id) return <RadicalList />;
  const r = radicalById(id);
  if (!r) return <Navigate to={radicalsPath} replace />;
  return <RadicalView r={r} />;
}
