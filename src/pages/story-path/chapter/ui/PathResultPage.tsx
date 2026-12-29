import { Link, Navigate, useLocation, useParams } from 'react-router';
import {
  chapterView,
  pathChapter,
  pathChapters,
  Seal,
  useStoryPath,
} from '@/entities/story-path/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  pathChapterPath,
  pathPracticePath,
  pathReviewPath,
  storyPathPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { useFocusOnMount, WriteIcon } from '@/shared/ui/index.ts';
import { PathBanner } from '@/widgets/story-path-map/index.ts';
import '@/pages/story-path/chapter/ui/pathChapter.css';

const date = new Intl.DateTimeFormat('en', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// How a completed chapter went: the seal, or the hard tasks between the learner and it.
export default function PathResultPage() {
  const chapter = pathChapter(useParams().chapter);
  const path = useStoryPath();
  const location = useLocation();
  const focus = useFocusOnMount<HTMLHeadingElement>();
  if (!chapter) return <Navigate to={storyPathPath} replace />;
  const { completed, review, helped, sealedAt } = chapterView(chapter, path);
  if (!completed) return <Navigate to={pathChapterPath(chapter.id)} replace />;

  // Set by the answer that earned the seal: only then it is stamped before the eyes.
  const state: unknown = location.state;
  const fresh =
    typeof state === 'object' && state !== null && 'sealed' in state;
  const first = Object.values(path[chapter.id]?.tasks ?? {}).map(
    (task) => task.first,
  );
  const next = pathChapters[pathChapters.indexOf(chapter) + 1];
  const stats = [
    [t.storyPath.tasks, first.length],
    [t.storyPath.firstTry, first.filter((o) => o === 'right').length],
    [t.storyPath.withHint, first.filter((o) => o === 'helped').length],
    [t.storyPath.hard, review],
  ] as const;

  return (
    <main className="app page-frame path-page">
      <PageToolbar
        back={{
          to: pathChapterPath(chapter.id),
          children: t.storyPath.backToChapter,
        }}
      />
      <PathBanner className="path-result">
        <Seal
          char={chapter.seal}
          earned={sealedAt !== undefined}
          size="large"
          fresh={fresh}
        />
        <p className="path-kicker">
          {t.storyPath.chapterName(chapter.lesson, chapter.title)}
        </p>
        <h1 ref={focus} tabIndex={-1}>
          {fresh ? t.storyPath.sealEarned : t.storyPath.chapterDone}
        </h1>
        <p>
          {sealedAt === undefined
            ? t.storyPath.sealHint
            : t.storyPath.sealedOn(date.format(sealedAt))}
        </p>
        <dl className="path-stats">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="path-actions">
          {review > 0 && (
            <Link className="btn primary" to={pathReviewPath(chapter.id)}>
              <WriteIcon name="restart" /> {t.storyPath.review(review)}
            </Link>
          )}
          {helped > 0 && (
            <Link className="btn" to={pathPracticePath(chapter.id)}>
              <WriteIcon name="hint" /> {t.storyPath.practise(helped)}
            </Link>
          )}
          {next && (
            <Link
              className={review ? 'btn' : 'btn primary'}
              to={pathChapterPath(next.id)}
            >
              {t.storyPath.nextChapter} <WriteIcon name="arrow" />
            </Link>
          )}
          <Link className="btn" to={storyPathPath}>
            {t.storyPath.seeMap}
          </Link>
        </div>
      </PathBanner>
    </main>
  );
}
