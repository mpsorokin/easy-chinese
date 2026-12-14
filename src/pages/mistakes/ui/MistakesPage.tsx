import { useMemo } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';
import { classLesson } from '@/entities/class-lesson/index.ts';
import {
  readingStory,
  storyFolder,
  storyMistakesPath,
  storyPath,
} from '@/entities/story/index.ts';
import {
  classMistakeSource,
  isClassSource,
  isLiveRound,
  sessionKey,
  getProgress,
  isMistakeMode,
  loadSessions,
  radicalMistakeSource,
  useProgress,
  storyMistakeSource,
} from '@/entities/practice/index.ts';
import { radicalById } from '@/entities/radical/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  classesPath,
  classJourneyPath,
  fromJourney,
  withJourney,
  classMistakesPath,
  classPath,
  radicalMistakesPath,
  radicalPath,
  radicalsPath,
  readingFolderIds,
  readingFolderPath,
  readingPath,
  type ReadingFolderId,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import {
  buildMistakesReview,
  reviewRounds,
  reviewSummary,
} from '@/pages/mistakes/model/mistakeReview.ts';
import '@/pages/mistakes/ui/mistakes.css';

// Where the mistakes of one class or one story are reviewed.
type MistakesScope = {
  source: string; // the mistakes' source prefix
  session: string;
  path: string;
  journey?: boolean;
  back: { to: string; children: string };
  context: string;
  contextLang?: string;
};
const formatIcons = {
  mixed: 'restart',
  meaning: 'book',
  listening: 'volume',
  word: 'layers',
  writing: 'brush',
  sentence: 'layers',
} as const;

function Mistakes({
  scope,
  format,
}: {
  scope: MistakesScope;
  format: string | undefined;
}) {
  const { session, source } = scope;
  const path = withJourney(scope.path, scope.journey);
  if (format !== undefined) {
    if (!isMistakeMode(format)) return <Navigate to={path} replace />;
    return (
      <QuizPage
        key={sessionKey(format, session)}
        session={sessionKey(format, session)}
        title={t.mistakes.modes[format]}
        subtitle={<p className="mistakes-context">{t.classMistakes}</p>}
        className="mistakes-quiz"
        closeIcon={<WriteIcon name="back" />}
        back={path}
        exitLabel={t.classMistakes}
        instructions={<p className="mistakes-review-rule">{t.mistakes.rule}</p>}
        build={() =>
          buildMistakesReview(getProgress().mistakes, format, source)
        }
        trackActivity={isClassSource(source) ? 'daily' : true}
        canResume={(saved) => isLiveRound(saved, getProgress().mistakes)}
      />
    );
  }
  return <MistakesList key={path} scope={scope} />;
}

export default function MistakesPage() {
  const journey = fromJourney(useLocation().search);
  const { lesson: lessonParam, format } = useParams();
  const lesson = classLesson(lessonParam);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const { id } = lesson;
  return (
    <Mistakes
      format={format}
      scope={{
        source: classMistakeSource(id),
        session: String(id),
        path: classMistakesPath(id),
        journey,
        back: journey
          ? { to: classJourneyPath, children: t.classJourneyBack }
          : { to: classPath(id), children: t.classBackToLesson },
        context: t.lessonN(id),
      }}
    />
  );
}

// The review of the mistakes made in one story's rounds.
export function StoryMistakesPage() {
  const { folder, story: storyId, format } = useParams();
  const story = readingStory(storyId);
  if (!story)
    return (
      <Navigate
        to={
          readingFolderIds.includes(folder as ReadingFolderId)
            ? readingFolderPath(folder as ReadingFolderId)
            : readingPath
        }
        replace
      />
    );
  if (folder !== storyFolder(story))
    return <Navigate to={storyMistakesPath(story)} replace />;
  return (
    <Mistakes
      format={format}
      scope={{
        source: storyMistakeSource(story.id),
        session: `story-${story.id}`,
        path: storyMistakesPath(story),
        back: { to: storyPath(story), children: t.readingBackToStory },
        context: story.titleZh,
        contextLang: 'zh-Hans',
      }}
    />
  );
}

// The review of the mistakes made in one radical's quizzes.
export function RadicalMistakesPage() {
  const { radical: id, format } = useParams();
  const r = radicalById(id);
  if (!r) return <Navigate to={radicalsPath} replace />;
  return (
    <Mistakes
      format={format}
      scope={{
        source: radicalMistakeSource(r.id),
        session: `radical-${r.id}`,
        path: radicalMistakesPath(r.id),
        back: { to: radicalPath(r.id), children: t.radicalBack },
        context: `${t.radicalLabel} ${r.form}`,
      }}
    />
  );
}

function MistakesList({ scope }: { scope: MistakesScope }) {
  const { path, session, source, back, context, contextLang } = scope;
  const { progress } = useProgress();
  const { rows, counts } = useMemo(
    () => reviewSummary(progress.mistakes, source),
    [progress.mistakes, source],
  );
  const rounds = reviewRounds(
    counts,
    loadSessions().quiz,
    session,
    progress.mistakes,
  );
  const mixed = rounds.find(({ mode }) => mode === 'mixed');
  const formats = rounds.filter(({ mode }) => mode !== 'mixed');
  const total = rows.reduce((sum, { count }) => sum + count, 0);

  return (
    <main className="app page-frame mistakes-page">
      <PageToolbar back={back} />
      <header className="mistakes-heading">
        <p className="mistakes-context" lang={contextLang}>
          {context}
        </p>
        <h1>{t.classMistakes}</h1>
        {total > 0 && (
          <p className="mistakes-meta">{t.mistakes.total(total)}</p>
        )}
      </header>

      {mixed && (
        <Link
          className="mistakes-mixed"
          to={withJourney(`${path}/mixed`, scope.journey)}
        >
          <span className="mistakes-mixed-title">
            <span className="mistakes-icon">
              <WriteIcon name={formatIcons.mixed} />
            </span>
            <span>
              <strong>{t.mistakes.modes.mixed}</strong>
              <span className="mistakes-meta">
                {t.mistakes.questions(mixed.count)}
              </span>
            </span>
          </span>
          <span className="mistakes-start">
            {mixed.saved ? t.mistakes.resume : t.mistakes.start}
            <WriteIcon name="arrow" />
          </span>
        </Link>
      )}

      {formats.length > 0 && (
        <section
          className="mistakes-section"
          aria-labelledby="mistakes-formats-title"
        >
          <h2 id="mistakes-formats-title">{t.mistakes.formats}</h2>
          <div className="mistakes-modes">
            {formats.map(({ mode, count, saved }) => (
              <Link
                key={mode}
                className="mistakes-mode"
                to={withJourney(`${path}/${mode}`, scope.journey)}
              >
                <span className="mistakes-icon">
                  <WriteIcon name={formatIcons[mode]} />
                </span>
                <span>
                  <strong>{t.mistakes.modes[mode]}</strong>
                  <span className="mistakes-meta">
                    {saved ? t.mistakes.resume : t.mistakes.questions(count)}
                  </span>
                </span>
                <WriteIcon className="mistakes-mode-chevron" name="chevron" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {rows.length > 0 && (
        <section
          className="mistakes-section"
          aria-labelledby="mistakes-queue-title"
        >
          <h2 id="mistakes-queue-title">{t.mistakes.queue}</h2>
          <ul className="mistakes-list" role="list">
            {rows.map(({ item, count, pinyin, meaning }) => (
              <li key={item}>
                <div className="mistakes-entry">
                  <div className="mistakes-reading">
                    <strong lang="zh-Hans">{item}</strong>
                    {pinyin && <span lang="zh-Latn-pinyin">{pinyin}</span>}
                  </div>
                  {meaning && (
                    <span className="mistakes-meta" lang="en">
                      {meaning}
                    </span>
                  )}
                </div>
                <span className="mistakes-count">
                  {t.mistakes.pending(count)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!rows.length && (
        <section className="mistakes-empty">
          <span className="mistakes-icon">
            <WriteIcon name="circle-check" />
          </span>
          <h2>{t.mistakes.empty}</h2>
          <p className="mistakes-meta">{t.mistakes.emptyHint}</p>
        </section>
      )}
    </main>
  );
}
