import { Link } from 'react-router';
import {
  chapterView,
  Seal,
  useStoryPath,
  type PathChapter,
} from '@/entities/story-path/index.ts';
import { pathChapterPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/features/story-path/ui/pathLink.css';

// From a class or a story to its chapter of Story Path, with the progress there.
export default function PathLink({
  chapter,
  title,
}: {
  chapter: PathChapter;
  title: string;
}) {
  const { done, total, sealedAt } = chapterView(chapter, useStoryPath());
  return (
    <Link className="path-link" to={pathChapterPath(chapter.id)} lang="en">
      <Seal char={chapter.seal} earned={sealedAt !== undefined} />
      <span>
        <small>{title}</small>
        <strong>{chapter.title}</strong>
        <small>{t.storyPath.exercises(done, total)}</small>
      </span>
      <WriteIcon name="chevron" />
    </Link>
  );
}
