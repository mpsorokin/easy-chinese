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
  exerciseSummary,
  pendingEntries,
  radicalMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import { RADICAL_EXERCISES } from '@/entities/exercise/index.ts';
import { copybookStart } from '@/entities/course/index.ts';
import { LessonCharCard } from '@/widgets/lesson-cards/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  ExerciseGrid,
  lessonTiles,
  mistakesLinkLabel,
  type ExerciseTile,
} from '@/widgets/exercise-grid/index.ts';
import { RadicalHeader } from '@/widgets/radical-header/index.ts';
import {
  LessonProgress,
  MedalBadge,
  MedalRules,
} from '@/widgets/medals/index.ts';
import { Meter, SpeakButton, WriteIcon } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import flashcards from '@/shared/art/radicals/flashcards.webp';
import write from '@/shared/art/radicals/write.webp';
import meaning from '@/shared/art/radicals/meaning.webp';
import toChar from '@/shared/art/radicals/toChar.webp';
import listen from '@/shared/art/radicals/listen.webp';
import listenMeaning from '@/shared/art/radicals/listenMeaning.webp';
import {
  radicalCardsPath,
  radicalMistakesPath,
  radicalPath,
  radicalQuizPath,
  radicalWritePath,
  radicalsPath,
} from '@/shared/config/index.ts';
import '@/shared/ui/page.css';
import '@/pages/radicals/ui/radicals.css';

// A radical's exercise cards: results, how many passed, the medal, characters written.
function useRadicalSummary(r: Radical) {
  const { progress } = useProgress();
  const chars = radicalChars(r);
  return {
    chars,
    ...exerciseSummary(progress, radicalKey(r.id), chars, RADICAL_EXERCISES),
  };
}

function RadicalCard({ r }: { r: Radical }) {
  const { chars, ...summary } = useRadicalSummary(r);
  return (
    <li>
      <Link
        className={'lesson-ex radical-card' + (summary.medal ? ' done' : '')}
        to={radicalPath(r.id)}
      >
        <span
          className="lesson-ex-tile radical-tile"
          data-radical={r.id}
          lang="zh-Hans"
        >
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <path d="M0 0L80 80M80 0L0 80M40 0V80M0 40H80" />
          </svg>
          <span>{r.form}</span>
        </span>
        <span className="lesson-ex-copy">
          <b>
            <span lang="zh-Latn">{r.py}</span>{' '}
            <span lang="zh-Hans">{r.name}</span>
          </b>
          <WriteIcon name="chevron" />
          <span className="lesson-ex-hint">
            <span className="radical-meaning">{r.en}</span>
            <span className="radical-separator"> · </span>
            <span className="radical-card-chars">
              <span
                className="radical-preview"
                lang="zh-Hans"
                aria-hidden="true"
              >
                {chars.slice(0, 4).map((char) => (
                  <span key={char}>{char}</span>
                ))}
              </span>
              {t.radicalCharCount(chars.length)}
            </span>
          </span>
          <span className="radical-card-progress">
            <LessonProgress progress={summary} />
          </span>
        </span>
      </Link>
    </li>
  );
}

// A picture on each exercise tile; a new radical exercise without one fails to compile.
type RadicalExercise = (typeof RADICAL_EXERCISES)[number];
const illustrations: Record<RadicalExercise, string> = {
  write,
  meaning,
  toChar,
  listen,
  listenMeaning,
};

// The flashcards as the first tile, as in the classes: practice only, so without stars.
const cardsTile = (r: Radical): ExerciseTile => ({
  key: 'cards',
  to: radicalCardsPath(r.id),
  title: t.radicalCards.title,
  icon: 'layers',
  hint: t.radicalCardsHint(r.chars.length),
  art: <img alt="" src={flashcards} />,
  label: t.radicalCards.title,
});

function RadicalList() {
  return (
    <main className="app page-frame lesson-page radicals-page radical-palette">
      <header className="lesson-head">
        <PageToolbar
          back={{ to: '/', className: 'lesson-back', children: t.homeLabel }}
        />
        <div className="radical-hero radicals-banner">
          <p className="lesson-kicker" lang="zh-Hans">
            部首
          </p>
          <h1>{t.radicals}</h1>
        </div>
        <p className="radicals-intro">{t.radicalsIntro}</p>
        <MedalRules />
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
  const { chars, results, done, total, medal, written } = useRadicalSummary(r);
  // Characters, each once however often it was missed.
  const count = pendingEntries(
    progress.mistakes,
    radicalMistakeSource(r.id),
    r.chars,
    ({ c }) => c,
  ).length;

  return (
    <main className="app page-frame radical-screen radical-overview">
      <RadicalHeader
        view="overview"
        radical={r}
        back={{ to: radicalsPath, children: t.radicals }}
      >
        <div className="radical-study">
          <Link
            className="radical-btn radical-primary"
            to={radicalCardsPath(r.id)}
          >
            <WriteIcon name="layers" />
            {t.radicalCards.title}
            <WriteIcon name="arrow" />
          </Link>
          <div className="radical-progress">
            <Meter value={done} max={total} />
            {t.radicalExercisesDone(done, total)}{' '}
            {medal && <MedalBadge medal={medal} />}
          </div>
        </div>
      </RadicalHeader>
      <section>
        <div className="radical-section-head">
          <h2>{t.radicalChars(chars.length)}</h2>
          <Link
            className="radical-btn radical-misses"
            to={radicalMistakesPath(r.id)}
            aria-label={mistakesLinkLabel(count)}
          >
            <WriteIcon name="restart" />
            {t.classMistakes}
            <span>{count}</span>
            <WriteIcon name="chevron" />
          </Link>
        </div>
        <div className="radical-grid">
          {r.chars.map((e) => (
            <LessonCharCard key={e.c} entry={e} best={best[e.c]}>
              <span className="radical-parts" lang="zh-Hans">
                {decomposition(r, e)}
              </span>
              <SpeakButton className="radical-audio" text={e.c} />
            </LessonCharCard>
          ))}
        </div>
      </section>
      <section>
        <h2>{t.exercisesLabel}</h2>
        <ExerciseGrid
          pictures
          columns={RADICAL_EXERCISES.length + 1}
          tiles={[
            cardsTile(r),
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
              // The tiles are RADICAL_EXERCISES, so every one has a picture.
              art: (ex) => (
                <img alt="" src={illustrations[ex as RadicalExercise]} />
              ),
            }),
          ]}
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
