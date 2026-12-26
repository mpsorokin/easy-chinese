import { Link } from 'react-router';
import type { ReadingStory } from '@/entities/story/index.ts';
import type { MedalProgress } from '@/entities/practice/index.ts';
import { storyCover } from '@/pages/reading/model/storyCovers.ts';
import { t } from '@/shared/i18n/index.ts';
import { pad } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { LessonProgress } from '@/widgets/medals/index.ts';

// A story in a reading folder, or one of a long text: its number, titles, size, cover and the
// exercises passed. A red microphone marks one with a recording (Play Pro).
export default function StoryCard({
  story,
  to,
  index,
  recorded,
  playing = false,
  progress,
}: {
  story: Pick<
    ReadingStory,
    'id' | 'titleZh' | 'titleEn' | 'level' | 'lessons' | 'lineCount'
  >;
  to: string;
  index: number;
  recorded: boolean;
  playing?: boolean; // its recording is the one in the player
  progress?: MedalProgress; // none for a story without exercises
}) {
  return (
    <Link
      to={to}
      className="reading-card"
      aria-current={playing ? 'true' : undefined}
    >
      <span className="reading-card-copy">
        <span className="reading-card-title">
          <span className="reading-card-number">{pad(index + 1)}</span>{' '}
          <span lang="zh-Hans">{story.titleZh}</span>
        </span>
        <span className="reading-card-english">{story.titleEn}</span>
        <span className="reading-card-meta">
          <WriteIcon name="book" strokeWidth={1.6} />
          {story.level && <span>{story.level}</span>}
          {story.lessons && <span>{t.readingLessons(...story.lessons)}</span>}
          <span>{t.readingLines(story.lineCount)}</span>
        </span>
      </span>
      <img src={storyCover(story.id)} alt="" loading="lazy" decoding="async" />
      {progress && <LessonProgress progress={progress} />}
      <WriteIcon name="chevron" />
      {recorded && (
        <span
          className="reading-card-pro"
          role="img"
          aria-label={t.recordingBadgeLabel}
        >
          <WriteIcon name="microphone" />
          {t.recordingBadge}
        </span>
      )}
    </Link>
  );
}
