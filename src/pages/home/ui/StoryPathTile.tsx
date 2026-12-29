import { Link } from 'react-router';
import { pathSummary, useStoryPath } from '@/entities/story-path/index.ts';
import { storyPathPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/home/ui/storyPathTile.css';

// Story Path on Home: the chapter to go on with, its progress and the seals received. The
// button goes on from the last exercise, the rest of the card opens the map.
export default function StoryPathTile() {
  const { current, to, seals, chapters } = pathSummary(useStoryPath());
  return (
    <article className="home-panel story-path-tile">
      <div className="story-path-tile-copy">
        <h3>
          <Link to={storyPathPath}>{t.storyPath.title}</Link>
        </h3>
        <p>{t.storyPath.tagline}</p>
        {current ? (
          <>
            <p className="story-path-tile-chapter">
              {t.storyPath.chapterName(
                current.chapter.lesson,
                current.chapter.title,
              )}
            </p>
            <Meter value={current.done} max={current.total} />
            <p className="story-path-tile-count">
              {t.storyPath.exercises(current.done, current.total)}
              <span>{t.storyPath.seals(seals, chapters)}</span>
            </p>
          </>
        ) : (
          <p className="story-path-tile-chapter">{t.storyPath.allSealed}</p>
        )}
      </div>
      <Link className="story-path-tile-cta" to={to}>
        {!current
          ? t.storyPath.openMap
          : current.state === 'new'
            ? t.storyPath.start
            : t.storyPath.continue}
        <WriteIcon name="arrow" />
      </Link>
    </article>
  );
}
