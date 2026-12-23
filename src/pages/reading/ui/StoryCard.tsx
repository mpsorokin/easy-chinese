import { Link } from 'react-router';
import { storyPath, type ReadingStory } from '@/entities/story/index.ts';
import type { MedalProgress } from '@/entities/practice/index.ts';
import { storyAudio } from '@/pages/reading/model/storyAudio.ts';
import { storyCover } from '@/pages/reading/model/storyCovers.ts';
import { t } from '@/shared/i18n/index.ts';
import { pad } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { LessonProgress } from '@/widgets/medals/index.ts';

// A story in a reading folder: its number, titles, size, cover and the exercises passed. A
// red microphone marks a story with a recording (Play Pro).
export default function StoryCard({
  story,
  index,
  progress,
}: {
  story: ReadingStory;
  index: number;
  progress?: MedalProgress; // none for a story without exercises
}) {
  return (
    <Link to={storyPath(story)} className="reading-card">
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
          <span>{t.readingLines(story.lines.length)}</span>
        </span>
      </span>
      <img src={storyCover(story.id)} alt="" loading="lazy" decoding="async" />
      {progress && <LessonProgress progress={progress} />}
      <WriteIcon name="chevron" />
      {storyAudio(story.id) && (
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
