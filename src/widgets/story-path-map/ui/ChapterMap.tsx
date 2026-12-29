import { Link } from 'react-router';
import {
  pathAreas,
  Seal,
  type ChapterView,
} from '@/entities/story-path/index.ts';
import { storyCover } from '@/entities/story/index.ts';
import { pathChapterPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon, type IconName } from '@/shared/ui/index.ts';
import Road from '@/widgets/story-path-map/ui/Road.tsx';
import '@/widgets/story-path-map/ui/chapterMap.css';

const STATE_ICON: Partial<Record<ChapterView['state'], IconName>> = {
  started: 'bolt',
  review: 'restart',
  sealed: 'check',
};

// The state of a chapter in words. A finished one with hard tasks left says both.
function stateText({ state, completed, review }: ChapterView): string {
  const { states } = t.storyPath;
  const base =
    state === 'review' && completed
      ? `${states.completed} · ${states.review}`
      : states[state];
  return state === 'sealed' && review ? `${base} · ${states.review}` : base;
}

// All the chapters along one winding road, through the three areas.
export default function ChapterMap({
  views,
  current,
}: {
  views: readonly ChapterView[];
  current: string | undefined; // the chapter to go on with
}) {
  return (
    <div className="path-map">
      {pathAreas.map((area) => {
        const chapters = views.filter(
          ({ chapter }) => chapter.area === area.id,
        );
        const [first] = chapters;
        const last = chapters.at(-1);
        if (!first || !last) return null;
        return (
          <section
            key={area.id}
            className={`path-area path-area-${area.id}`}
            aria-labelledby={`path-area-${area.id}`}
          >
            <header className="path-area-head">
              <p>
                {t.storyPath.areaLessons(
                  first.chapter.lesson,
                  last.chapter.lesson,
                )}
              </p>
              <h2 id={`path-area-${area.id}`}>{area.title}</h2>
              <span lang="zh-Hans">{area.zh}</span>
            </header>
            <ol className="path-rows" role="list">
              {chapters.map((view) => (
                <ChapterStop
                  key={view.chapter.id}
                  view={view}
                  side={views.indexOf(view) % 2 ? 'right' : 'left'}
                  current={view.chapter.id === current}
                  lastOfArea={view === last}
                  lastOfAll={view === views.at(-1)}
                />
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

function ChapterStop({
  view,
  side,
  current,
  lastOfArea,
  lastOfAll,
}: {
  view: ChapterView;
  side: 'left' | 'right';
  current: boolean;
  lastOfArea: boolean;
  lastOfAll: boolean;
}) {
  const { chapter, state, done, total } = view;
  const icon = STATE_ICON[state];
  return (
    <li
      className={
        `path-row path-stop path-${side} state-${state}` +
        (current ? ' current' : '') +
        (lastOfArea ? ' last-of-area' : '')
      }
    >
      {!lastOfAll && <Road side={side} filled={done / total} />}
      <Link
        className="path-stop-link"
        to={pathChapterPath(chapter.id)}
        aria-current={current ? 'step' : undefined}
      >
        <span className="path-medallion">
          <img
            src={storyCover(chapter.main.story)}
            alt=""
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
          />
          {icon && (
            <span className="path-badge">
              <WriteIcon name={icon} strokeWidth={2.6} />
            </span>
          )}
        </span>
        <span className="path-stop-copy">
          <span className="path-stop-lesson">
            {t.storyPath.lesson(chapter.lesson)}
            {current && <b>{t.storyPath.current}</b>}
          </span>
          <strong>{chapter.title}</strong>
          <span className="path-stop-phrases" lang="zh-Hans">
            {chapter.phrases}
          </span>
          <span className="path-stop-state">
            {t.storyPath.exercisesShort(done, total)} · {stateText(view)}
          </span>
        </span>
      </Link>
      {state === 'sealed' && <Seal char={chapter.seal} earned />}
    </li>
  );
}
