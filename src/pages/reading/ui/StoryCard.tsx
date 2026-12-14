import { Link } from 'react-router';
import { storyPath, type ReadingStory } from '@/entities/story/index.ts';
import type { WordStatuses } from '@/entities/vocabulary/index.ts';
import { storyCover } from '@/pages/reading/model/storyCovers.ts';
import { storyCoverage } from '@/pages/reading/model/storyCoverage.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

// A story in a reading folder: its number, titles, size, cover and how much of its
// vocabulary is already known.
export default function StoryCard({
  story,
  index,
  statuses,
}: {
  story: ReadingStory;
  index: number;
  statuses: WordStatuses;
}) {
  const { knownPercent, fresh } = storyCoverage(story.id, statuses);
  return (
    <Link to={storyPath(story)} className="reading-card">
      <span className="reading-card-copy">
        <span className="reading-card-title">
          <span className="reading-card-number">
            {String(index + 1).padStart(2, '0')}
          </span>{' '}
          <span lang="zh-Hans">{story.titleZh}</span>
        </span>
        <span className="reading-card-english">{story.titleEn}</span>
        <span className="reading-card-meta">
          <WriteIcon name="book" strokeWidth={1.6} />
          {story.level && <span>{story.level}</span>}
          {story.lessons && <span>{t.readingLessons(...story.lessons)}</span>}
          <span>{t.readingLines(story.lines.length)}</span>
        </span>
      </span>
      <img src={storyCover(story.id)} alt="" loading="lazy" decoding="async" />
      <span className="reading-progress">
        <span>{t.readingKnown(knownPercent)}</span>
        <span className="reading-track" aria-hidden="true">
          <span style={{ width: `${knownPercent}%` }} />
        </span>
        <span>{t.readingFresh(fresh)}</span>
      </span>
      <WriteIcon name="chevron" />
    </Link>
  );
}
